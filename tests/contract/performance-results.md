# Backend Performance Smoke

The warm smoke suite exercises health, metadata, board, task listing, create, update, state movement, and delete. Each measured request completed below 1,000 ms on the local host.

| Backend | Result |
|---|---|
| Spring Boot | Passed; maximum measured request was below 1 second |
| Flask | Passed; maximum measured request was below 1 second |

Run the checks with `pytest tests/contract/test_performance.py --backend-url http://localhost:8080` or `--backend-url http://localhost:5000`.
