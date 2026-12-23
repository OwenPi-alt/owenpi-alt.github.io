# Receipt callback acceptance example

This standalone Java portfolio example starts with an empty in-memory store and synthetic receipts. It needs no database, credentials or customer records.

## Run

Download ReceiptDemo.java from this directory. With JDK 21 installed, run `java ReceiptDemo.java` in the download directory. It starts a temporary HTTP server on the loopback interface, sends its own requests, checks the results and exits.

## Expected behavior

The example identifies a payment by merchant and reference. Amounts are in cents.

| Request | Expected HTTP status | Check |
|---|---|---|
| First A,R0,180000 | 201 | One record created |
| Same request again | 200 | Already processed, count unchanged |
| Same reference for 180001 cents | 409 | Conflict, original amount unchanged |
| Zero amount | 400 | Invalid input rejected |
| Same reference from merchant B | 201 | Separate record, no change to A |

The program processes 100 references in sequence, sending 10 identical requests concurrently per reference. The first 1,000 requests must yield 100 new records and 900 replays. The last three checks then run separately, bringing the final count to 101.

## Code review notes

With a separate read and write, two threads can both see an absent record. This example uses putIfAbsent for an atomic write within a single process. Restarting it clears the store.

For a deployed system, review reference scope, callback authentication, database uniqueness, transactions and reconciliation. Test two instances receiving the same callback, lose the response after commit, retry and inspect the database. Before rollout, agree on how to roll back code while preserving posted payments and checking balances.

## Database replay

Download receipt_replay.py alongside this guide and run `python3 receipt_replay.py`. Two processes open the same temporary SQLite database. A composite primary key covers merchant and reference. The two processes meet at a barrier before each attempt and the database enforces uniqueness inside a transaction.

Each submits 100 requests. Expect 100 inserts and 100 duplicates. After both processes exit, a new connection replays all 100 receipts. A changed amount on an existing reference must trigger a conflict. The final count stays at 100 and the total stays at 18,000,000 cents. The temporary database is deleted on exit.

For a handover, check balances after duplicate callbacks, missing transactions after interrupted processing, and traceability when amounts disagree. For a real payment provider, also check the full transaction fields and authenticate the callback according to its contract.
