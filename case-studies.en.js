// Detailed case narratives. Business cases retain their confirmed role boundaries;
// Technical cases describe workflows and implementation details.
window.PORTFOLIO_CASE_STUDIES = {
  agents: {
    "title": "Multi-Agent Engineering and Project Knowledge Platform",
    "meta": "Personal project · Architecture and workflow design · AI-assisted development",
    "thesis": "What stops an agent from acting on an outdated plan?",
    "flow": [
      {
        "name": "Planning",
        "detail": "Codex assigns requirement IDs"
      },
      {
        "name": "Test design",
        "detail": "AGY proposes edge cases for human approval"
      },
      {
        "name": "Code review",
        "detail": "Codex implements, AGY reviews the diff"
      },
      {
        "name": "Verification",
        "detail": "Tests run on that commit before sign-off"
      }
    ],
    "responsibility": "I drew on my experience with asynchronous jobs in Java backends to design the architecture and workflow of this local Python console. I built it with AI assistance. Codex plans and implements changes. AGY independently designs acceptance cases and reviews the code. Delivery also requires test results for the same commit and human sign-off.",
    "tags": [
      "Python",
      "Multi-Agent",
      "Context Engineering",
      "Agent Memory",
      "LLM Wiki",
      "MCP",
      "SQLite",
      "Git Worktree",
      "JSON Schema",
      "Human-in-the-loop",
      "Agent Evaluation",
      "Token usage",
      "Cost monitoring"
    ],
    "sections": [
      {
        "heading": "Why score decisions and sources separately?",
        "body": "A refund policy originally allowed all in-store refunds to the original payment method. A revision excluded cash. The first four notes led the model to apply the old rule. Following wiki links to the source led it to reject the cash refund. Across the fixed-order group, 19 decisions were right but only 15 also cited the right source."
      },
      {
        "heading": "Measuring usage per call",
        "body": "The standalone harness recorded input, cached input, output and elapsed time per process. Across 36 calls, 260,864 of 519,828 input tokens were cached. Output totaled 666 tokens. Standard API rates imply $2.20, or $4.19 without cache discounts. These are estimates for ChatGPT-authenticated sessions, not billed amounts."
      },
      {
        "heading": "What these results can establish",
        "body": "All three rounds reused six synthetic scenarios, once per configuration. I rotated the three conditions in round one and alternated the pair in round two. Round three ranked source notes by character bigram similarity to the questions. The wiki links were preselected. Full history, wiki inputs and lexical retrieval all scored 24/24. Cache variation made some shorter inputs more expensive. The exercise measures decisions given selected evidence. It cannot establish retrieval quality across projects, production reliability or recurring savings."
      },
      {
        "heading": "When a clarification invalidates approval",
        "body": "One regression test adds a constraint while the plan awaits approval. The user now requires negative integers to be preserved. The controller appends the timestamped clarification to the original request, archives the previous plan and rejects attempts to approve it. Codex revises the plan and AGY updates the acceptance cases. The user reviews both together. Before any edits, the scheduler checks the plan hash and Git baseline again. A mismatch stops the run."
      },
      {
        "heading": "Catching requirements both agents might miss",
        "body": "Codex assigns a REQ ID to each requirement and lists acceptance criteria, exclusions and open questions. AGY (Gemini) receives both the original request and the draft. It designs cases from the request, then checks the draft for gaps. The controller requires a case for every ID and at least one boundary or failure case overall. Both agents could still miss a rule, so the human reviewer checks the original."
      },
      {
        "heading": "What carries over between sessions",
        "body": "SQLite stores task state and execution records. Planning draws on the first four active notes in project approval order, each capped at 1,500 characters. Users retire stale notes manually. This bounds input size but can miss a newer, more relevant note. For specific rules, I follow links from the module’s wiki back to the source. The implementation agent receives the approved plan and acceptance cases. A repair run also gets the review findings. This keeps the full chat history out of the handoff. If a note conflicts with the request, I check the source and ask the owner to resolve any ambiguity."
      },
      {
        "heading": "How the LLM Wiki preserves project history",
        "body": "For ongoing projects, I maintain a Markdown index with AI assistance. It links current rules, design decisions and reasons for changes to the original requirements and versions. I mark superseded rules and keep past acceptance records separately. In a new session, I follow those links as needed. The wiki can lag behind, so I check intent against the latest approved source and behavior against code and tests."
      },
      {
        "heading": "Tool access and recovery after interruption",
        "body": "MCP tools provide read-only access. After human approval, Codex edits an isolated Git worktree. A file lock limits each local database to one scheduler. It handles up to two projects concurrently but dispatches only one step per project at a time to avoid competing edits to the same baseline. On restart it checks execution records before dispatching work again. Cancellation stays pending until the supervisor confirms exit. Model steps default to a 15-minute timeout. Planning, test design and review allow at most two retries for eligible timeouts and other transient failures. If an interrupted coding task has already changed files, the scheduler pauses for inspection."
      },
      {
        "heading": "Who authorizes test commands?",
        "body": "I reserve test configuration for the user. Repository files and model responses cannot authorize commands. Git worktrees separate files, while the macOS sandbox restricts access. Before a local test, the runner attempts to read the controller database and open a network connection. Both attempts must be denied for the test to start."
      },
      {
        "heading": "Reviewing and testing the same commit",
        "body": "AGY receives the original request, approved plan, commit ID and full diff. It returns a JSON verdict with issue severities. Oversized diffs require splitting the task. A failed review triggers at most two repair rounds. Unresolved issues stop the workflow so the user can reconsider the scope and resubmit. A separate runner checks out the same commit and executes human-approved test commands. A trusted integration can also register CI evidence by commit ID, artifact digest and receipt. Identical receipts are processed once. Results from a different commit are rejected."
      },
      {
        "heading": "Tracing a run that produced no changes",
        "body": "The scheduler records the stage, input hash, status and timestamps for each attempt. In one local run on a synthetic project using real models, Codex produced no changes on its first attempt. The trace showed implementation_empty. After a worktree check and renewed authorization, the second attempt reached Gemini review. The runner then passed three business test cases."
      },
      {
        "heading": "Where runs stopped",
        "body": "I checked the final states of seven archived runs on synthetic local projects across versions. Four completed, two stopped with no code changes and one stopped at the sandbox check. Three completed runs recorded both Codex and Gemini, with three business cases passing in each. The versions differ, so I use these records to diagnose failures rather than estimate production success rates."
      },
      {
        "heading": "What the regression suite covers",
        "body": "All 26 state-machine tests passed in about 41 seconds on a local run with a simulated model adapter. This excludes model inference. Cases included rejecting stale approvals after clarification, avoiding duplicate dispatch on restart and rejecting test results from another commit."
      }
    ]
  },
  security: {
    "title": "Web Penetration Testing",
    "meta": "Personal practice · Authorized website assessment",
    "thesis": "Assessing the impact of SQL injection.",
    "flow": [
      {
        "name": "Scope",
        "detail": "Authorized site"
      },
      {
        "name": "Finding",
        "detail": "SQL injection"
      },
      {
        "name": "Impact",
        "detail": "Data exposure"
      }
    ],
    "responsibility": "During an authorized assessment of a website, I used sqlmap to verify a SQL injection vulnerability and confirmed that it exposed database records to read access.",
    "tags": [
      "Kali Linux",
      "Burp Suite",
      "OWASP ZAP",
      "sqlmap",
      "SQL Injection"
    ],
    "sections": [
      {
        "heading": "What the test established",
        "body": "The finding concerns confidentiality. I verified read access and make no claims about write access, administrative privileges or host control. Site identifiers, endpoints, table names and records are omitted."
      },
      {
        "heading": "Tools and backend safeguards",
        "body": "My web security toolkit also includes Kali Linux, Burp Suite and OWASP ZAP. In a Java backend review, I would check parameter binding, the tables accessible to the application account and regression coverage for the original finding."
      }
    ]
  },
  commerce: {
    "title": "Restaurant Orders & Payments",
    "meta": "Baiweiyun (百味云) · Senior Software Engineer / Technical Team Lead · 2016.10 — 2018.04",
    "resultScale": "Average daily orders: 3,000+.",
    "thesis": "An order can be processed while its notification is still waiting for a device acknowledgment.",
    "flow": [
      {
        "name": "Business entry",
        "detail": "Orders and store operations"
      },
      {
        "name": "Order service",
        "detail": "Core business workflow"
      },
      {
        "name": "Payment integration",
        "detail": "Payment gateway connections"
      },
      {
        "name": "Device notification",
        "detail": "Persistent connections, push, and acknowledgments"
      }
    ],
    "responsibility": "At Baiweiyun, I was responsible for architecture and core development on Yun Xiao Er and Yun Zhang Gui. I led the order module, built the payment gateway and contributed to risk controls. For the restaurant, the next question after an order was accepted was whether its printer and staff had received it.",
    "tags": [
      "Business architecture",
      "Orders / Payments",
      "RabbitMQ",
      "Netty",
      "Redis",
      "JPush"
    ],
    "sections": [
      {
        "heading": "Order state and payment integration",
        "body": "The order module manages the restaurant workflow. The gateway handles external payment channels. During integration, we could inspect the order state and channel response separately and bring in the risk-control module when needed."
      },
      {
        "heading": "Notifying a disconnected terminal",
        "body": "The notification service consumes new orders from RabbitMQ. It uses a Netty connection first and JPush as a fallback to notify store printers and restaurant staff. Sending the message does not confirm that a terminal received it."
      },
      {
        "heading": "Retrying an unacknowledged order",
        "body": "Application acknowledgements identify outstanding notifications. Retries are bounded, and a Redis counter limits duplicate pushes across nodes. An acknowledgement tells us about notification delivery, not whether a printer finished the job."
      }
    ]
  },
  aigc: {
    "title": "AIGC Production Workflow",
    "meta": "Personal project · Built with AI coding assistance",
    "resultScale": "",
    "thesis": "When a generation request times out, how can the task recover without reserving the same budget twice?",
    "flow": [
      {
        "name": "Shot ledger",
        "detail": "Versions, requests, and budgets"
      },
      {
        "name": "Simulated execution",
        "detail": "Submission, polling, and recovery"
      },
      {
        "name": "Quality review",
        "detail": "Technical checks tied to versions"
      },
      {
        "name": "Edit assembly",
        "detail": "Sequencing, mixing, and subtitles"
      }
    ],
    "responsibilityLabel": "Implementation",
    "responsibility": "I built the shot-task ledger, budget accounting and media checks with AI coding assistance. One tricky case is a generation request that times out after submission. Before sending it again, the workflow needs to establish what happened to the previous attempt.",
    "tags": [
      "Python",
      "SQLite WAL",
      "FFmpeg / ffprobe",
      "State machines",
      "Budget reservations",
      "Task recovery"
    ],
    "sections": [
      {
        "heading": "Holding the reservation after a timeout",
        "body": "A SQLite database in WAL mode records shot versions, request hashes, attempts and audit events. A submission with an unknown outcome keeps its budget reservation. On recovery, the workflow checks earlier attempts before querying the provider, reconciling a result or submitting again."
      },
      {
        "heading": "A new prompt does not reset the retry count",
        "body": "Project and episode budget checks and reservations share a transaction, with costs stored as integers. Attempts count across prompt versions, and material rejected during quality checks retains the simulated cost of its generation attempt."
      },
      {
        "heading": "Checking the exact asset that goes into the edit",
        "body": "FFmpeg and ffprobe check dimensions, duration, audio tracks, black frames and freezes. Content approval is tied to the request, file and review context, so a replacement asset needs a fresh review. I used a simulated provider to exercise timeouts, interruptions and repeat attempts, then checked local media to verify that shot assembly, audio mixing and subtitling used the approved asset versions."
      }
    ]
  },
  scrm: {
    "title": "360 Zhikexing | WeCom SCRM Platform",
    "meta": "Qifu Technology · Platform architecture and core development · Employment 2018.04–2026.03 · Project 2021.05–2026.03",
    "resultScale": "About 50 agents managed 300–500 WeCom accounts.",
    "thesis": "Built the backend for a shared WeCom workspace used by telesales and customer engagement teams to serve loan customers.",
    "context": "When an agent replies, the management backend sends the message through Dubbo to the WeCom gateway. Customer records and loan orders follow a separate path between the platform, the telesales system (TMK), customer service (ICS) and CRM.",
    "flow": [
      {
        "name": "Agent sign-in",
        "detail": "Accounts by enterprise"
      },
      {
        "name": "Shared inbox",
        "detail": "Dubbo backend"
      },
      {
        "name": "Messaging",
        "detail": "WeCom gateway"
      }
    ],
    "decisions": [
      {
        "title": "Keeping accounts separate by enterprise",
        "problem": "Several enterprises share the same service. Account lookups, cache reads and locks all need the same enterprise identifier.",
        "choice": "I used corp_id to identify the current tenant and included it in cache keys and lock names. Two enterprises using the same business key therefore access separate cache entries and locks.",
        "benefit": "Each enterprise had its own account, cache and lock scope."
      },
      {
        "title": "Getting the result of a contact request",
        "problem": "Agents could add a customer through either the DLL or the RPA integration. For RPA requests, the workspace needed both the account status and the result of the task.",
        "choice": "RPA tracked account status, accepted tasks and reported their results. The same workflow let operators schedule Moments posts centrally.",
        "benefit": "Operators could schedule work and review feedback instead of repeating each action account by account."
      }
    ],
    "checks": [
      "Does the account belong to the enterprise making the query?",
      "Does the sign-in callback identify the correct messaging and WeCom accounts?"
    ],
    "outcome": "Operators can tag and reassign customers, create groups in bulk, review conversations and track customer acquisition. For campaigns, they configure coupons and cash gifts in the workspace. A third-party service issues the rewards, and staff can look up each issuance record.",
    "responsibility": "At Qifu, I led backend development for Zhikexing from the ground up. I designed and built the core services for a desktop inbox where agents could read and reply across WeCom accounts.",
    "tags": [
      "Java",
      "Dubbo",
      "XXL-JOB",
      "Apollo",
      "RPA",
      "Multi-tenancy"
    ]
  },
  finance: {
    "title": "Contract Receipts and Reconciliation",
    "meta": "Sole developer · Accounts receivable and reconciliation",
    "thesis": "How much of an incoming payment is a deposit, and how much settles the contract balance?",
    "flow": [
      {
        "name": "Import transactions",
        "detail": "Bank and Alipay"
      },
      {
        "name": "Match contract",
        "detail": "Check the payee"
      },
      {
        "name": "Allocate receipt",
        "detail": "Deposit and order payment"
      },
      {
        "name": "Check evidence",
        "detail": "Compare receipt references"
      }
    ],
    "responsibility": "I independently built the contract receipts and reconciliation system. An XXL-JOB task imports bank and Alipay transactions. For each receipt, finance needs to identify the contract and split the payment between the deposit and the order.",
    "tags": [
      "Java",
      "Spring Boot",
      "PostgreSQL",
      "XXL-JOB",
      "OCR"
    ],
    "sections": [
      {
        "heading": "Checking the balance when a receipt is applied",
        "body": "A contract can be paid in instalments. When a receipt is matched, the system checks the payee against the contracting entity and recalculates the allocation against the outstanding receivable. It rejects an amount above that balance. For an accepted match, the transaction retains both the deposit and order amounts."
      },
      {
        "heading": "Reversing a confirmed receipt",
        "body": "The previous transaction state determines whether the contract total needs adjusting. When a confirmed receipt is marked refunded, the system reverses that amount and updates the contract status."
      },
      {
        "heading": "Tracing the supporting receipt",
        "body": "OCR reads the reference on the uploaded receipt and compares it with the transaction reference. Both the extracted value and the match flag are retained, so finance can check a discrepancy against the original document."
      }
    ]
  },
  telemarketing: {
    "title": "Telesales System Modernization",
    "meta": "Qifu Technology · Development lead · Employment 2018.04–2026.03 · Project 2018.04–2026.03",
    "resultScale": "1,200+ seats at peak.",
    "thesis": "The monolith needed service decomposition alongside fixes for lock contention, timeouts, and out-of-memory failures.",
    "flow": [
      {
        "name": "Calling requests",
        "detail": "Manual and automated outbound calls"
      },
      {
        "name": "Rule validation",
        "detail": "Call restrictions, blocklists, and limits"
      },
      {
        "name": "Service coordination",
        "detail": "Business calls and task management"
      },
      {
        "name": "Data access",
        "detail": "Caching, queries, and hot/cold separation"
      }
    ],
    "responsibility": "I led the move from a monolith to microservices, designed and built core services, and coordinated releases with product, QA and operations. Both agent and automated calling continued to change during the migration.",
    "tags": [
      "Java / Dubbo",
      "Microservices",
      "CompletableFuture",
      "JVM",
      "MySQL / Redis",
      "XXL-JOB / Apollo"
    ],
    "sections": [
      {
        "heading": "Separating outbound call checks",
        "body": "Before a call can go out, the system checks calling restrictions, blocklists, phone numbers and attempt limits. A dedicated service handles those checks. XXL-JOB runs scheduled tasks, and Apollo manages configuration."
      },
      {
        "heading": "Returning partial agent profiles",
        "body": "Agent tags come from several downstream services. The system fetches them concurrently with CompletableFuture and bounds the work with a bounded thread pool. If one lookup fails, the caller still gets the tags that other services returned."
      },
      {
        "heading": "Investigating lock contention, timeouts and out-of-memory failures",
        "body": "The monolith exhibited all three symptoms. My work included tuning the JVM, refining SQL indexes and Redis caching, and separating hot and cold data. A faster response alone could not tell us whether the query improved, less data reached the JVM, or a downstream service recovered."
      }
    ]
  },
  'customer-ai': {
    "title": "AI Customer Support & Knowledge Retrieval",
    "meta": "Qifu Technology · Message & routing contributor · Employment 2018.04–2026.03 · Project 2026.02–2026.03",
    "resultScale": "Simulated testing: 65% self-service resolution rate.",
    "thesis": "I contributed to support-message processing and routing based on business context.",
    "flow": [
      {
        "name": "Message intake",
        "detail": "Receive inquiries and persist records"
      },
      {
        "name": "Scenario routing",
        "detail": "Rules, classification, and context"
      },
      {
        "name": "Knowledge retrieval",
        "detail": "Relevance scores and thresholds"
      },
      {
        "name": "Reply & feedback",
        "detail": "Citations, calls, and operational records"
      }
    ],
    "responsibility": "I contributed to inquiry processing and routing for the AI support system. A customer might be supplying missing information, asking for a status update or asking for help that needs a person. The current support ticket provides context for that decision.",
    "tags": [
      "Java 17",
      "Spring Boot 3",
      "LangChain4j",
      "RabbitMQ",
      "PostgreSQL",
      "RAG / Bailian"
    ],
    "sections": [
      {
        "heading": "Persisting an inquiry before calling the model",
        "body": "The system receives inquiries through RabbitMQ and saves a processing record before calling the model asynchronously. Message and task state guide duplicate detection, retries and timeout cleanup, leaving a record of where processing stopped."
      },
      {
        "heading": "Choosing the next step for a ticket",
        "body": "The router keeps a bounded ticket history. Rules, model classification and retrieval are applied in stages to choose between clarification, a status lookup, a knowledge search and human handoff."
      },
      {
        "heading": "Tracing a reply to its sources",
        "body": "Retrieval scores and thresholds from the Bailian knowledge base affect the reply. The platform records the route, retrieved passages, prompt version, model, token usage and operational feedback. Those records let reviewers check the material retrieved before examining the generated answer."
      }
    ]
  },
  messaging: {
    "title": "Enterprise Marketing Messaging Platform",
    "meta": "Qifu Technology · Architecture & core development · Employment 2018.04–2026.03 · Project 2020.05–2024.07",
    "resultScale": "Approximately 3–5 million outreach events per day, rising to about 30–50 million per day during major promotions.",
    "thesis": "Kafka accepts the requests, a rule chain validates them, and channel strategies handle dispatch.",
    "flow": [
      {
        "name": "Request intake",
        "detail": "Asynchronous Kafka processing"
      },
      {
        "name": "Business rules",
        "detail": "Filtering, rate limits, and validation"
      },
      {
        "name": "Channel strategy",
        "detail": "Channel and provider selection"
      },
      {
        "name": "Delivery handling",
        "detail": "Provider integration and exceptions"
      }
    ],
    "responsibility": "I was responsible for the platform architecture and core services. I led development of the rules engine and integrated external messaging providers. The platform handles IVR, SMS, push notifications and bot outreach, and produces channel bills for finance.",
    "tags": [
      "Java",
      "Kafka",
      "Chain of responsibility",
      "Channel strategies",
      "Asynchronous processing",
      "Multiple providers"
    ],
    "sections": [
      {
        "heading": "Queued requests still compete for channel capacity",
        "body": "Kafka buffers incoming requests so each channel can consume at its own pace. To investigate a delay, we have to look at queue depth alongside rate limits, channel quotas and downstream throughput."
      },
      {
        "heading": "Checking a request before choosing a provider",
        "body": "I used a chain of responsibility for blocklist checks, rate limits, number lookup, batch splitting and template validation. SMS routing then considers the carrier, provider weights and remaining quota. If no route is available, the configured exception handler takes over."
      },
      {
        "heading": "Rebuilding a billing period",
        "body": "XXL-JOB calculates SMS, IVR and other charges for a time window and rolls them up by department. A monthly rerun clears the old details and totals for that window before recalculating. A failure flag identifies work for the retry job."
      }
    ]
  },
  dify: {
    "title": "Dify Self-Service Assistant for Operations",
    "meta": "Qifu Technology · Project contributor · Employment 2018.04–2026.03 · Project 2025.05–2026.03",
    "resultScale": "Operations self-service resolution rate: 90%.",
    "thesis": "Let operations query internal systems from 360Teams by translating questions into API calls.",
    "flow": [
      {
        "name": "Operations question",
        "detail": "360Teams bot"
      },
      {
        "name": "Question understanding",
        "detail": "Intent recognition and parameter extraction"
      },
      {
        "name": "Business query",
        "detail": "Calls to existing internal APIs"
      },
      {
        "name": "Response assembly",
        "detail": "Answers based on query results"
      }
    ],
    "responsibility": "I contributed to a self-service lookup tool for operations staff. Questions about data, status or business rules often used to go to a developer. Staff can now ask the bot in 360Teams, where they already work.",
    "tags": [
      "Dify",
      "Intent recognition",
      "Parameter extraction",
      "Business APIs",
      "Workflow orchestration",
      "360Teams"
    ],
    "sections": [
      {
        "heading": "Turning a question into an API request",
        "body": "Dify identifies the lookup the user needs and extracts the parameters required by the internal API. The existing business service supplies the data, and the bot uses its response to compose the answer."
      },
      {
        "heading": "Tracing an incorrect answer",
        "body": "Start with the original question: did the workflow select the right lookup and extract its arguments? Next, inspect the API response. If the data is correct there, compare the reply with the returned fields to find an omission or misreading."
      }
    ]
  }
};
