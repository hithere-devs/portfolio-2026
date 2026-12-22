/** Grouped the way the résumé groups them. */
export const stack: { name: string; items: string[] }[] = [
	{
		name: 'Agents',
		items: ['LiveKit', 'OpenAI Agents SDK', 'MCP', 'Temporal', 'RAG', 'SapBERT + BM25', 'Pinecone', 'LangChain'],
	},
	{
		name: 'Evals and training',
		items: ['SFT', 'DPO', 'LLM-as-judge', 'Drift detection', 'Qwen 3', 'Gemma 3', 'ONNX', 'FP8 quantization'],
	},
	{
		name: 'Backend',
		items: ['Go', 'Python', 'TypeScript', 'Node.js', 'Gin', 'FastAPI', 'gRPC', 'Kafka', 'PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch'],
	},
	{
		name: 'Cloud',
		items: ['AWS', 'GCP', 'Kubernetes', 'ECS', 'Docker', 'Terraform', 'ArgoCD', 'GitHub Actions', 'Datadog', 'Grafana', 'Prometheus', 'OpenTelemetry'],
	},
	{
		name: 'Frontend',
		items: ['React', 'Next.js', 'tRPC', 'Three.js', 'Tailwind'],
	},
];
