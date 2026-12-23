"""Run: python3 receipt_replay.py. Synthetic SQLite test, no third-party dependencies."""
import concurrent.futures
import multiprocessing
import os
import sqlite3
import tempfile
from pathlib import Path

START = None

def initialize(barrier):
    global START
    START = barrier

def post(db, ref, cents=180000):
    # The client may lose its response after this transaction commits.
    with db:
        inserted = db.execute(
            'INSERT INTO postings VALUES (?,?,?) ON CONFLICT(merchant,ref) DO NOTHING',
            ('A', ref, cents)
        ).rowcount
        if inserted:
            return 'created'
        saved = db.execute('SELECT cents FROM postings WHERE merchant=? AND ref=?',
                           ('A', ref)).fetchone()[0]
        return 'replay' if saved == cents else 'conflict'

def worker(path):
    db = sqlite3.connect(path, timeout=15)
    try:
        db.execute('PRAGMA synchronous=FULL')
        outcomes = []
        for i in range(100):
            START.wait(timeout=30)
            outcomes.append(post(db, f'R{i}'))
        return os.getpid(), outcomes
    finally:
        db.close()

def verify(condition, message):
    if not condition:
        raise RuntimeError(message)

def main():
    with tempfile.TemporaryDirectory() as directory:
        path = str(Path(directory) / 'sample.sqlite')
        db = sqlite3.connect(path)
        try:
            db.execute('PRAGMA journal_mode=WAL')
            db.execute('''CREATE TABLE postings (
                merchant TEXT NOT NULL, ref TEXT NOT NULL, cents INTEGER NOT NULL,
                PRIMARY KEY (merchant,ref), CHECK (cents>0))''')
            db.commit()
        finally:
            db.close()
        ctx = multiprocessing.get_context('spawn')
        with concurrent.futures.ProcessPoolExecutor(
                max_workers=2, mp_context=ctx, initializer=initialize,
                initargs=(ctx.Barrier(2),)) as pool:
            (pid1,a),(pid2,b) = pool.map(worker, [path,path])
            verify(pid1 != pid2, 'expected two independent workers')
            verify(len(a)==len(b)==100 and all(sorted(pair)==['created','replay']
                    for pair in zip(a,b)), 'unexpected concurrent result')
        # Both workers have exited. Replay without consulting their responses.
        db = sqlite3.connect(path, timeout=15)
        try:
            verify(all(post(db,f'R{i}')=='replay' for i in range(100)), 'unexpected insert')
            verify(post(db,'R0',180001)=='conflict', 'mismatched amount')
            count, cents = db.execute('SELECT COUNT(*),SUM(cents) FROM postings').fetchone()
            verify((count,cents)==(100,18000000), 'ledger mismatch')
            print('2 workers: 100 created + 100 duplicates. Reopened: 100 replays.')
            print('1 amount conflict rejected. 100 records, 18000000 cents. PASS')
        finally:
            db.close()

if __name__ == '__main__':
    main()
