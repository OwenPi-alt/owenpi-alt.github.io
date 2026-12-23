// Detailed case narratives. Business cases retain their confirmed role boundaries;
// Technical cases describe workflows and implementation details.
window.PORTFOLIO_CASE_STUDIES = {
  agents: {
    "title": "Multi-Agent Engineering and Project Knowledge Platform",
    "meta": "Personal project · Architecture and development",
    "thesis": "Can an agent’s tests catch a regression?",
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
    "responsibility": "I built a local development console where Codex writes code and AGY (Gemini) reviews it against the requirements. To see whether an agent could write useful tests, I deliberately moved a shutdown record to the wrong day in a copy of a Java photo printing service.",
    "tags": [
      "Java",
      "Spring Boot",
      "JUnit 5",
      "H2",
      "Python",
      "SQLite",
      "MCP",
      "Git Worktree",
      "LLM Wiki"
    ],
    "sections": [
      {
        "heading": "Which business day owns a 6 a.m. shutdown?",
        "body": "A printer starts at 10 p.m. and shuts down at 6 a.m. Both events belong to the opening day. When I assigned shutdown to its calendar date, all 27 existing tests still passed. The new JUnit test expected December 17 and got December 18."
      },
      {
        "heading": "Did the photo actually print?",
        "body": "If a device acknowledgement goes missing, an operator needs to check the outcome. Duplicate messages should open just one case. When I removed the flag that sends the case for review, the test failed. A second test checked that duplicate supply records were counted once and that a changed quantity triggered a conflict."
      },
      {
        "heading": "Exactly 600 seconds offline",
        "body": "The timeout starts at 600 seconds offline. When I changed the rule to require more than 600 seconds, an existing test errored later while processing a receipt. The new test checked seconds 599, 600 and 601 directly and pinpointed the comparison."
      },
      {
        "heading": "All four tests caught their respective regressions",
        "body": "Codex received the rules and test interfaces without knowing which lines would change. Each new test caught its assigned regression. In four fresh sessions, Codex proposed fixes using only the rules and modified snippets. All 31 tests (27 original and four new) passed with those fixes in a local copy. The service cases and supply records used H2 in memory. The eight calls took 83 seconds in total, equivalent to about $0.55 at API rates."
      },
      {
        "heading": "Avoiding duplicate work",
        "body": "I had handled duplicate refund requests in Java. A similar problem came up with agents. After a restart, the previous attempt might already have edited files. The scheduler handles two projects at once, one step at a time per project. It checks SQLite records and pauses for inspection if it finds partial edits. It waits for the worker to exit before marking a cancellation complete."
      },
      {
        "heading": "When requirements change",
        "body": "A clarification before implementation invalidates the old approval. Codex updates the plan and AGY derives acceptance cases and counterexamples from the request. After approval, the controller checks the plan and Git revision before starting in a separate worktree. Review and testing use the same commit. If two rounds of repairs still leave issues, the workflow pauses for me to review the scope."
      },
      {
        "heading": "Tool access and tests",
        "body": "MCP tools are read-only. Before running a user-approved test command, the controller checks that the sandbox denies network and controller database access. If either check fails, local execution stops. An independent CI runner can supply results tied to a commit, artifact digest and receipt. Repeated receipts count once."
      },
      {
        "heading": "Why an old rule slipped through",
        "body": "I use a project wiki to track changes and link back to original requirements. Taking the first four approved notes can omit a later revision. In a simulated refund case, the old policy allowed refunds to the original payment method. A later rule excluded cash. With only the first four notes, the model approved the cash refund."
      },
      {
        "heading": "Right decision, wrong source",
        "body": "With fixed-order notes, 19 of 24 decisions were correct, but four of those cited outdated rules. That left 15 correct decisions with the right source. Full history, wiki links and character bigram retrieval each scored 24/24 on these scenarios. The 36 calls used 519,828 input tokens, including 260,864 cached tokens, and 666 output tokens. The API equivalent was about $2.20."
      }
    ]
  },
  security: {
    "title": "Web Penetration Testing",
    "meta": "Web security · Authorized penetration test",
    "thesis": "An authorized SQL injection test exposed database records and a website super admin account.",
    "flow": [
      {
        "name": "Scope",
        "detail": "Website"
      },
      {
        "name": "SQL injection",
        "detail": "sqlmap"
      },
      {
        "name": "Findings",
        "detail": "Database records and a site admin account"
      }
    ],
    "responsibility": "During an authorized penetration test, I used sqlmap to confirm a SQL injection vulnerability. I obtained database records and a super administrator account for the site.",
    "tags": [
      "Kali Linux",
      "Burp Suite",
      "OWASP ZAP",
      "sqlmap",
      "SQL Injection"
    ],
    "sections": [
      {
        "heading": "Testing tools",
        "body": "Kali Linux · Burp Suite · OWASP ZAP · sqlmap"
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
        "body": "Application acknowledgements identify outstanding notifications. Retries are bounded, and a Redis counter limits duplicate pushes across nodes. Notification delivery and print completion are separate events."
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
        "body": "The monolith exhibited all three symptoms. My work included tuning the JVM, refining SQL indexes and Redis caching, and separating hot and cold data."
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
