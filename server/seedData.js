export const INITIAL_SEED = {
  profile: {
    name: 'Shiva Rai',
    role: 'Full Stack Developer',
    tagline:
      '2026 B.Tech graduate building Node.js, React, and database-backed web applications.',
    aboutParagraphs: [
      "I'm a Full Stack Developer based in Bhopal, India, with a B.Tech in Information Technology, Electronics and Communication Engineering (2022–2026).",
      "My experience includes a software internship on Omniview Labs' Opus B2B 3D VR furniture platform and freelance prompt engineering at Autodraft, alongside personal projects covering REST and GraphQL APIs, authentication, databases, and cloud deployment.",
    ],
    avatarUrl:
      'https://avatars.githubusercontent.com/u/206543593?s=4000&u=6ebf708f8bb06d4685928cf86ed821fd3628833f&v=4',
    email: 'shivarai9098@gmail.com',
    phone: '+91 9098271003',
    birthday: '28 March 2004',
    location: 'Bhopal, India, 462023',
    resumeUrl: '',
    mapEmbedUrl: '',
    sceneConfig: {
      primaryColor: '#38bdf8',
      secondaryColor: '#818cf8',
      accentColor: '#34d399',
      particleCount: 900,
      rotationSpeed: 0.35,
      wireframeMode: false,
    },
  },
  services: [
    {
      title: 'Backend Development',
      description:
        'Server-side application logic, database schemas, and authentication workflows with Node.js and Express.',
      icon: 'Server',
      sortOrder: 1,
    },
    {
      title: 'Full Stack Development',
      description:
        'End-to-end web applications connecting React interfaces with Node.js APIs and SQL/NoSQL databases.',
      icon: 'Layers',
      sortOrder: 2,
    },
    {
      title: 'API Design',
      description:
        'RESTful and GraphQL API endpoints with JWT and OAuth 2.0 access control, input validation, and documentation.',
      icon: 'Webhook',
      sortOrder: 3,
    },
    {
      title: 'Frontend Development',
      description:
        'Responsive user interfaces built with React, Redux state management, and modern CSS.',
      icon: 'MonitorSmartphone',
      sortOrder: 4,
    },
  ],
  skills: [
    { name: 'Node.js', category: 'Backend & APIs', level: 80, color: '#34d399', sortOrder: 1 },
    { name: 'Express', category: 'Backend & APIs', level: 80, color: '#94a3b8', sortOrder: 2 },
    { name: 'GraphQL', category: 'Backend & APIs', level: 80, color: '#f472b6', sortOrder: 3 },
    { name: 'Socket.io', category: 'Backend & APIs', level: 80, color: '#e2e8f0', sortOrder: 4 },
    { name: 'JWT & OAuth 2.0', category: 'Backend & APIs', level: 80, color: '#38bdf8', sortOrder: 5 },
    { name: 'PostgreSQL', category: 'Databases & ORM', level: 80, color: '#60a5fa', sortOrder: 6 },
    { name: 'MongoDB', category: 'Databases & ORM', level: 80, color: '#10b981', sortOrder: 7 },
    { name: 'Redis', category: 'Databases & ORM', level: 80, color: '#f87171', sortOrder: 8 },
    { name: 'Prisma / TypeORM', category: 'Databases & ORM', level: 80, color: '#34d399', sortOrder: 9 },
    { name: 'React', category: 'Frontend', level: 80, color: '#38bdf8', sortOrder: 10 },
    { name: 'Redux', category: 'Frontend', level: 80, color: '#a78bfa', sortOrder: 11 },
    { name: 'Docker', category: 'Cloud & DevOps', level: 80, color: '#0ea5e9', sortOrder: 12 },
    { name: 'Kubernetes', category: 'Cloud & DevOps', level: 80, color: '#3b82f6', sortOrder: 13 },
    { name: 'AWS', category: 'Cloud & DevOps', level: 80, color: '#fb923c', sortOrder: 14 },
    { name: 'Terraform', category: 'Cloud & DevOps', level: 80, color: '#a78bfa', sortOrder: 15 },
    { name: 'GitHub Actions', category: 'Cloud & DevOps', level: 80, color: '#94a3b8', sortOrder: 16 },
    { name: 'Prompt Engineering', category: 'AI & Prompting', level: 80, color: '#c084fc', sortOrder: 17 },
  ],
  projects: [
    {
      title: 'REST API Service',
      category: 'Backend Development',
      dateLabel: 'December 2024',
      imageUrl: 'https://picsum.photos/id/1011/800/600',
      description:
        'A comprehensive RESTful API service built with Node.js and Express, featuring JWT authentication, rate limiting, and comprehensive error handling. This service provides a robust backend infrastructure for modern web applications with scalable architecture and best practices.',
      architecture:
        'Layered Controller-Service-Repository pattern with Redis-backed sliding-window rate limiting, centralized error middleware, and compound MongoDB indexes.',
      impact:
        'Protected endpoints against abuse via token-bucket throttling and standardized OpenAPI/Swagger documentation for rapid frontend integration.',
      techStack: ['Node.js', 'Express', 'MongoDB', 'JWT', 'Redis'],
      highlights: [
        'JWT-based authentication and authorization',
        'Rate limiting and request throttling with Redis',
        'Comprehensive API documentation with Swagger',
        'Centralized error handling and logging middleware',
        'Database indexing for optimal query performance',
      ],
      liveUrl: 'https://api-demo.example.com',
      githubUrl: 'https://github.com/shivarai28/rest-api-service',
      featured: true,
      sortOrder: 1,
    },
    {
      title: 'GraphQL Server',
      category: 'Backend Development',
      dateLabel: 'November 2024',
      imageUrl: 'https://picsum.photos/id/1012/800/600',
      description:
        'A modern GraphQL server implementation using Apollo Server, providing flexible and efficient data querying capabilities. Features include real-time subscriptions, data loader for batch processing, and comprehensive schema design.',
      architecture:
        'Apollo Server backed by PostgreSQL with per-request DataLoader batching to eliminate N+1 query bottlenecks and query-depth complexity guards.',
      impact:
        'Eliminated N+1 database roundtrips on nested relational queries and enabled real-time subscription updates over WebSockets.',
      techStack: ['GraphQL', 'Apollo Server', 'Node.js', 'PostgreSQL', 'DataLoader'],
      highlights: [
        'Type-safe schema with GraphQL SDL',
        'Real-time data with WebSocket subscriptions',
        'Efficient batch fetching with DataLoader',
        'Query complexity analysis & depth limiting',
        'Integrated GraphQL Playground',
      ],
      liveUrl: 'https://graphql-demo.example.com',
      githubUrl: 'https://github.com/shivarai28/graphql-server',
      featured: true,
      sortOrder: 2,
    },
    {
      title: 'Full Stack App',
      category: 'Full Stack',
      dateLabel: 'October 2024',
      imageUrl: 'https://picsum.photos/id/1013/800/600',
      description:
        'A complete full-stack application built with React and Node.js, featuring user authentication, real-time updates, and responsive design. Implements modern development practices including state management, API integration, and deployment automation.',
      architecture:
        'React + Redux Toolkit client paired with an Express REST API and Socket.io event channels backed by MongoDB.',
      impact:
        'Delivered low-latency collaborative state updates with automated Jest & React Testing Library regression checks.',
      techStack: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.io', 'Redux'],
      highlights: [
        'Real-time communication with WebSockets',
        'State management with Redux Toolkit',
        'Responsive UI with modern design patterns',
        'User authentication and authorization',
        'Automated testing with Jest and React Testing Library',
      ],
      liveUrl: 'https://fullstack-demo.example.com',
      githubUrl: 'https://github.com/shivarai28/fullstack-app',
      featured: true,
      sortOrder: 3,
    },
    {
      title: 'Microservices Architecture',
      category: 'Backend Development',
      dateLabel: 'September 2024',
      imageUrl: 'https://picsum.photos/id/1014/800/600',
      description:
        'A scalable microservices architecture implementing service discovery, API gateway, and inter-service communication. Built with Docker containers and orchestrated with Kubernetes for high availability and fault tolerance.',
      architecture:
        'Nginx API Gateway routing to containerized Node.js services registered in Consul, decoupled via RabbitMQ async queues on Kubernetes.',
      impact:
        'Decoupled synchronous request paths from background workloads with health probes and horizontal pod autoscaling.',
      techStack: ['Node.js', 'Docker', 'Kubernetes', 'RabbitMQ', 'Consul', 'Nginx'],
      highlights: [
        'Service discovery with Consul',
        'API Gateway with rate limiting',
        'Message queue for async communication',
        'Container orchestration with Kubernetes',
        'Health checks and auto-scaling',
      ],
      liveUrl: '',
      githubUrl: 'https://github.com/shivarai28/microservices-arch',
      featured: true,
      sortOrder: 4,
    },
    {
      title: 'CI/CD Pipeline',
      category: 'Frontend Development',
      dateLabel: 'August 2024',
      imageUrl: 'https://picsum.photos/id/1015/800/600',
      description:
        'Automated CI/CD pipeline using GitHub Actions and Jenkins, implementing continuous integration, testing, and deployment workflows. Features include automated testing, code quality checks, and multi-environment deployments.',
      architecture:
        'Multi-stage GitHub Actions & Jenkins pipeline provisioning AWS infrastructure with Terraform and SonarQube quality gates.',
      impact:
        'Automated build, lint, test, and zero-downtime staging/production rollouts with instant rollback on failed checks.',
      techStack: ['GitHub Actions', 'Jenkins', 'Docker', 'AWS', 'Terraform'],
      highlights: [
        'Automated testing on every commit',
        'Code quality analysis with SonarQube',
        'Multi-stage deployment pipeline',
        'Infrastructure as Code with Terraform',
        'Automated rollback on failures',
      ],
      liveUrl: '',
      githubUrl: 'https://github.com/shivarai28/cicd-pipeline',
      featured: false,
      sortOrder: 5,
    },
    {
      title: 'Cloud Deployment',
      category: 'Frontend Development',
      dateLabel: 'July 2024',
      imageUrl: 'https://picsum.photos/id/1016/800/600',
      description:
        'Cloud-native application deployment on AWS using modern DevOps practices. Implements auto-scaling, load balancing, and monitoring solutions for production-grade applications with high availability.',
      architecture:
        'ECS Fargate tasks behind an AWS Application Load Balancer, RDS Multi-AZ database, CloudFront CDN, and CloudWatch alarms.',
      impact:
        'Configured metric-driven auto-scaling and automated RDS snapshots for high-availability production workloads.',
      techStack: ['AWS', 'Terraform', 'CloudWatch', 'ECS', 'RDS'],
      highlights: [
        'Auto-scaling based on metrics',
        'Load balancing with AWS ALB',
        'Monitoring and alerting with CloudWatch',
        'Database replication and backups',
        'CDN integration with CloudFront',
      ],
      liveUrl: 'https://cloud-demo.example.com',
      githubUrl: 'https://github.com/shivarai28/cloud-deployment',
      featured: false,
      sortOrder: 6,
    },
    {
      title: 'Authentication System',
      category: 'Full Stack',
      dateLabel: 'June 2024',
      imageUrl: 'https://picsum.photos/id/1017/800/600',
      description:
        'A comprehensive authentication and authorization system featuring multiple authentication strategies, role-based access control, and secure session management. Implements OAuth 2.0, JWT tokens, and two-factor authentication.',
      architecture:
        'Passport.js multi-strategy auth (Local, Google, GitHub OAuth 2.0) with short-lived JWTs, Redis refresh token rotation, and RBAC.',
      impact:
        'Added 2FA, token revocation via Redis blacklists, and fine-grained role permissions across API routes.',
      techStack: ['Node.js', 'Passport.js', 'JWT', 'Redis', 'React', 'OAuth 2.0'],
      highlights: [
        'Multiple authentication strategies (Local, Google, GitHub)',
        'Role-based access control (RBAC)',
        'Two-factor authentication (2FA)',
        'Secure session management with Redis',
        'Password reset and email verification',
      ],
      liveUrl: 'https://auth-demo.example.com',
      githubUrl: 'https://github.com/shivarai28/auth-system',
      featured: false,
      sortOrder: 7,
    },
    {
      title: 'Database Design',
      category: 'Backend Development',
      dateLabel: 'May 2024',
      imageUrl: 'https://picsum.photos/id/1018/800/600',
      description:
        'Advanced database design and optimization project showcasing schema design, indexing strategies, and query optimization. Implements both SQL and NoSQL databases with migration strategies and data modeling best practices.',
      architecture:
        'Hybrid relational/document modeling using PostgreSQL (Prisma/TypeORM) and MongoDB with Redis read-through caching.',
      impact:
        'Demonstrated EXPLAIN ANALYZE query tuning, partial/composite indexing, and repeatable schema migrations.',
      techStack: ['PostgreSQL', 'MongoDB', 'Redis', 'Prisma', 'TypeORM'],
      highlights: [
        'Normalized database schema design',
        'Advanced indexing for performance',
        'Database migration strategies',
        'Query optimization and profiling',
        'Data replication and sharding',
      ],
      liveUrl: '',
      githubUrl: 'https://github.com/shivarai28/database-design',
      featured: false,
      sortOrder: 8,
    },
    {
      title: 'Serverless Functions',
      category: 'Backend Development',
      dateLabel: 'April 2024',
      imageUrl: 'https://picsum.photos/id/1019/800/600',
      description:
        'Collection of serverless functions deployed on AWS Lambda, demonstrating event-driven architecture and cost-effective scaling. Includes API endpoints, scheduled tasks, and event processors with minimal infrastructure management.',
      architecture:
        'Event-driven AWS Lambda functions triggered by API Gateway, S3 object events, and EventBridge schedules writing to DynamoDB.',
      impact:
        'Built pay-per-invocation workflows with dead-letter queues and structured CloudWatch observability.',
      techStack: ['AWS Lambda', 'API Gateway', 'DynamoDB', 'S3', 'CloudWatch'],
      highlights: [
        'Event-driven architecture',
        'Auto-scaling with zero maintenance',
        'Pay-per-use pricing model',
        'Integration with AWS services',
        'Monitoring and logging',
      ],
      liveUrl: 'https://serverless-demo.example.com',
      githubUrl: 'https://github.com/shivarai28/serverless-functions',
      featured: false,
      sortOrder: 9,
    },
  ],
  experience: [
    {
      role: 'Software Intern',
      company: 'Omniview Labs',
      period: 'Jan 2025 — April 2025',
      description:
        'Worked on Opus, a 3D VR B2B platform for furniture.\nResponsibilities: [TODO: Add your specific tasks on Opus]\nTools used: [TODO: List the languages, frameworks, and tools used]\nDelivered: [TODO: Describe a concrete feature, module, or fix you shipped]',
      sortOrder: 1,
    },
    {
      role: 'Freelance Prompt Engineer',
      company: 'Autodraft',
      period: 'Sep 2025 — Dec 2025',
      description:
        'Worked as a prompt engineer for Autodraft to help create a new product function.\nResponsibilities: [TODO: Describe how you wrote, tested, or refined prompts]\nTools used: [TODO: List the models, APIs, or evaluation tools used]\nDelivered: [TODO: State the specific function or workflow shipped]',
      sortOrder: 2,
    },
  ],
  education: [
    {
      institution: 'Sagar Institute of Technology',
      period: '2022 — 2026',
      degree:
        'B.Tech in Information Technology, Electronics and Communication Engineering',
      sortOrder: 1,
    },
    {
      institution: 'Subash Excellence School',
      period: '2021 — 2022',
      degree: '12th Standard',
      sortOrder: 2,
    },
    {
      institution: 'Subash Excellence School',
      period: '2019 — 2020',
      degree: '10th Standard',
      sortOrder: 3,
    },
  ],
  socials: [
    {
      platform: 'GitHub',
      url: 'https://github.com/shivarai28',
      icon: 'Github',
      sortOrder: 1,
    },
    {
      platform: 'LinkedIn',
      url: 'https://www.linkedin.com/in/shiva-rai-7436b1286',
      icon: 'Linkedin',
      sortOrder: 2,
    },
    {
      platform: 'Instagram',
      url: 'https://www.instagram.com/shiv_.28_',
      icon: 'Instagram',
      sortOrder: 3,
    },
  ],
  aiSettings: {
    provider: 'auto',
    model: 'gemini-2.0-flash',
    apiKey: '',
    interviewerNotes:
      'Open to Full-Time Backend, Full Stack, and AI Engineering roles (2026 B.Tech graduate). Strongest in Node.js, REST/GraphQL APIs, SQL/NoSQL databases, Docker/AWS, and practical LLM/Prompt Engineering.',
  },
};
