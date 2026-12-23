import java.util.List;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Supplier;

/** JDK 21. Synthetic failure cases, no customer records or network calls. */
public class TagLookupDemo {
    static void check(boolean condition, String detail) {
        if (!condition) throw new AssertionError(detail);
    }

    static void await(CountDownLatch latch) {
        try {
            if (!latch.await(10, TimeUnit.SECONDS)) throw new AssertionError("latch timeout");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }

    public static void main(String[] args) throws Exception {
        try (var workers = new ThreadPoolExecutor(2, 2, 0, TimeUnit.SECONDS,
                new ArrayBlockingQueue<>(1), new ThreadPoolExecutor.CallerRunsPolicy())) {
            var ready = new CountDownLatch(2);
            var release = new CountDownLatch(1);
            Supplier<String> slow = () -> {
                ready.countDown();
                await(release);
                return "available";
            };
            var first = CompletableFuture.supplyAsync(slow, workers);
            var second = CompletableFuture.supplyAsync(slow, workers);
            var caller = Thread.currentThread();
            var ranOn = new AtomicReference<Thread>();
            try {
                await(ready);
                var third = CompletableFuture.<String>supplyAsync(() -> {
                    throw new IllegalStateException("simulated lookup failure");
                }, workers).exceptionally(error -> "unavailable");
                check(workers.getQueue().size() == 1, "expected a full queue");
                var fourth = CompletableFuture.supplyAsync(() -> {
                    ranOn.set(Thread.currentThread());
                    return "available";
                }, workers);
                check(caller == ranOn.get(), "submission thread did not run fallback");
                release.countDown();
                var results = List.of(first, second, third, fourth).stream()
                        .map(CompletableFuture::join).toList();
                check(results.equals(List.of("available","available","unavailable","available")),
                        "unexpected partial result");
                System.out.println("2 busy workers + 1 queued. Caller ran #4. Results: " + results);
            } finally {
                release.countDown();
            }
        }
    }
}
