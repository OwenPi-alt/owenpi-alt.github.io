import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;

/**
 * Standalone interview / handover example. Run with: java ReceiptDemo.java (JDK 21).
 * Uses synthetic receipts, an ephemeral IPv4 loopback port and in-memory records only.
 * The callback key is unique per merchant and reference in this example.
 */
public class ReceiptDemo {
    record Receipt(String merchant, String ref) {}
    static final ConcurrentMap<Receipt, Long> ledger = new ConcurrentHashMap<>();

    static int post(String input) {
        String[] f = input.split(",", -1);
        if (f.length != 3 || !f[0].matches("[A-Z0-9]{1,16}") ||
            !f[1].matches("[A-Z0-9]{1,16}") || !f[2].matches("[1-9][0-9]{0,11}")) return 400;
        long cents = Long.parseLong(f[2]);
        Long prior = ledger.putIfAbsent(new Receipt(f[0], f[1]), cents);
        if (prior == null) return 201;
        return prior == cents ? 200 : 409;
    }

    static void check(boolean ok, String message) {
        if (!ok) throw new AssertionError(message);
    }

    public static void main(String[] args) throws Exception {
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 64);
        var handlers = Executors.newFixedThreadPool(8);
        server.setExecutor(handlers);
        server.createContext("/receipts", exchange -> {
            try (exchange) {
                int status = 405;
                if ("POST".equals(exchange.getRequestMethod())) {
                    byte[] data = exchange.getRequestBody().readNBytes(65);
                    status = data.length > 64 ? 413 : post(new String(data, StandardCharsets.US_ASCII));
                }
                exchange.sendResponseHeaders(status, -1);
            }
        });
        server.start();
        var endpoint = URI.create("http://127.0.0.1:" + server.getAddress().getPort() + "/receipts");
        try (var client = HttpClient.newBuilder().proxy(HttpClient.Builder.NO_PROXY)
                .version(HttpClient.Version.HTTP_1_1).build();
             var pool = Executors.newFixedThreadPool(10)) {
            class Sender {
                int send(String body) throws Exception {
                    var req = HttpRequest.newBuilder(endpoint).timeout(java.time.Duration.ofSeconds(10))
                            .POST(HttpRequest.BodyPublishers.ofString(body)).build();
                    return client.send(req, HttpResponse.BodyHandlers.discarding()).statusCode();
                }
            }
            var sender = new Sender();
            int created = 0, replayed = 0;
            for (int i = 0; i < 100; i++) {
                var gate = new CyclicBarrier(10);
                String body = "A,R" + i + ",180000";
                List<Callable<Integer>> calls = new ArrayList<>();
                for (int j = 0; j < 10; j++) calls.add(() -> {
                    gate.await(10, TimeUnit.SECONDS);
                    return sender.send(body);
                });
                int accepted = 0;
                for (var task : pool.invokeAll(calls, 25, TimeUnit.SECONDS)) {
                    int status = task.get();
                    if (status == 201) accepted++;
                    else if (status == 200) replayed++;
                    else throw new AssertionError("unexpected status " + status);
                }
                check(accepted == 1, "wrong count for " + body);
                created += accepted;
            }
            check(ledger.size() == 100 && created == 100 && replayed == 900, "duplicate check");
            System.out.printf("POST /receipts: 201=%d 200=%d records=%d%n",created,replayed,ledger.size());
            check(sender.send("A,R0,180001") == 409, "different amount");
            check(sender.send("A,R1,0") == 400, "invalid amount");
            check(ledger.size() == 100 && ledger.get(new Receipt("A","R0")) == 180000L,"overwrite");
            check(sender.send("B,R0,180000") == 201 && ledger.size() == 101, "merchant isolation");
            System.out.println("Other checks: 409 conflict, 400 invalid, 201 separate merchant. PASS");
        } finally {
            server.stop(0);
            handlers.shutdownNow();
        }
    }
}
