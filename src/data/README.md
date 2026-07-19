# Codebase Knowledge Extraction Pipeline

## 📌 Project Overview
This project provides an automated, LLM-powered pipeline for analyzing a Spring Boot REST API and turning it into a structured knowledge base.

It scans the core Java source files in the Sakila application, extracts class-level and method-level details, and produces a machine-readable JSON report that can be used for architecture review, documentation, and code comprehension.

### What the tool does
- Scans the Java source tree and focuses on the main application logic.
- Extracts file purpose, method signatures, and complexity notes.
- Builds a global summary of the project architecture.
- Writes the final output to a unified JSON document.

---

## 🏗️ Approach and Methodologies Employed

### 1. AST-Based Code Splitting
Instead of cutting files by arbitrary character count, the pipeline uses Tree-sitter to split Java code at meaningful structural boundaries such as class declarations and method blocks. This keeps related logic together and avoids breaking methods into confusing fragments.

### 2. Context Injection
Before sending code chunks to the model, the pipeline prepends file context such as:
`// File Context: UserController.java`
This ensures the model still understands which file the code belongs to.

### 3. Structured Output with Pydantic
The analysis is bound to a strict schema so the model always returns predictable JSON fields such as file path, purpose, complexity notes, and methods. 

### 4. Map-Reduce Summary Generation
The process first summarizes individual files and then combines those summaries into a high-level project overview without overwhelming the model context window.

### 5. Developer-Centric Output Design
The resulting JSON payload is generated with the assumption that developers are the primary end users. The data structure is designed to be highly readable for human engineers conducting architecture reviews, serving as a clean foundation for downstream UI visualization.

---

## 🚀 Best Practices Considered

- Cost and latency were optimized by using a lightweight model for structured extraction.
- Deduplication ensures that one physical file does not appear multiple times in the final output.
- The scanner is intentionally focused on application logic under the main Java source directory to reduce noise and isolate architectural components.
- **Separation of Concerns:** The ingestion and analysis scripts are entirely decoupled from any front-end presentation logic, treating the JSON output as an independent artifact.

---

## ⚠️ Assumptions and Limitations

### 1. Ingestion Strategy
*   **Assumption:** The pipeline assumes the `spring-rest-sakila` repository has been manually cloned to the local environment prior to execution. 
*   **Limitation:** The script does not programmatically clone the repository over the network. Furthermore, the ingestion strategy is specifically targeted at, and optimized for, the `spring-rest-sakila` codebase.

### 2. Code Complexity Analysis
*   **Limitation:** The `complexity_notes` field provides a qualitative assessment by the LLM regarding code readability and maintainability. It does not calculate or output hard quantitative metrics (e.g., cyclomatic complexity scores).

### 3. General Parsing Constraints
*   The pipeline assumes standard Java syntax and may be less precise with highly unusual language features.
*   It primarily analyzes Java source files and does not infer architectural context from configuration (XML/YAML) or database schema files.
*   Processing time scales sequentially with the size of the codebase to ensure careful, accurate data extraction.

---

## ⚙️ Local Setup

### Prerequisites
- Python 3.9 through 3.12 (Important: Python 3.13 is currently unsupported because the tree-sitter-languages binary bindings will fail to install on the 3.13 runtime).
- An OpenAI API key

### Installation
1. Clone the repository and move to the project root.
2. Create and activate a virtual environment:

```bash
python -m venv venv
source venv/bin/activate
```

3. Install the required dependencies:

```bash
pip install langchain-community langchain-text-splitters langchain-openai pydantic python-dotenv tree-sitter tree-sitter-languages
```

4. Create a `.env` file in the project root and add your API key:

```env
OPENAI_API_KEY=your_actual_api_key_here
```

5. Run the analyzer:

```bash
python analyzer.py
```

> The script will print progress while it processes the codebase and will generate the final output JSON file.

---

## 📄 Example Output
The script writes a JSON file with structure similar to this:

```json
{
  "project_name": "spring-rest-sakila",
  "project_overview": "A high-level overview of the application architecture.",
  "total_files_analyzed": 188,
  "classes": [
    {
      "file_path": "./spring-rest-sakila/src/main/java/...",
      "purpose": "A one-sentence summary of the file's role.",
      "complexity_notes": "Helpful notes about readability and complexity.",
      "methods": [
        {
          "name": "methodName",
          "signature": "public ReturnType methodName(Params...)",
          "description": "What the method does."
        }
      ]
    }
  ]
}
```

---

## 🔮 Future Roadmap & Extensibility

A 7,000-line JSON payload is an excellent data transport layer, but it is not built for direct consumption. To scale this pipeline into a production-grade developer tool, the roadmap is divided into two distinct execution paths depending on the end-user.

### 1. Developer-Facing Enhancements (Human UX)
To prevent human engineers from having to manually scan thousands of lines of raw JSON syntax, the next iteration will focus on visual scannability and interactive discovery:

*   **Automated Markdown Generator (`ARCHITECTURE.md`):** A lightweight downstream Python script that parses `output.json` to generate an indexed, human-readable documentation page. This will include a clickable Table of Contents, formatted tables for method signatures, and visual callout blocks highlighting classes with high `complexity_notes`.
*   **Searchable Single-Page Dashboard:** A standalone Next.js front-end interface that ingests the JSON payload. This will allow developers to instantly filter the entire repository by file path, method name, or specific architectural stereotypes (e.g., viewing only `@RestController` components or `@Service` classes via a tag filter).
*   **Mermaid.js Visual Dependency Mapping:** Dynamically translating the JSON schema relationships into Mermaid.js diagram strings, enabling GitHub to natively render live, visual flowcharts of how controllers, services, and repositories interconnect.

### 2. LLM-Facing Enhancements (Downstream AI Agents)
If the goal is to feed this extracted codebase knowledge back into another LLM or custom coding assistant, passing a single massive text file is highly inefficient. The architecture will expand to optimize token economy and retrieval accuracy:

*   **Vector Ingestion & Local RAG:** Shifting away from full-file context injection by chunking the JSON by individual class blocks, generating embeddings, and storing them in a vector database (e.g., Neon). When an engineer asks a downstream AI assistant a question about the code, the system will execute semantic searches to inject *only* the specific class metadata needed, dramatically reducing token costs and model hallucinations.
*   **Token-Efficient Serialization (YAML Conversion):** Converting the intermediate JSON structure to a clean YAML structure before feeding it to generative prompts. Dropping structural delimiters like commas, curly braces, and double quotes shrinks the raw token footprint by 15-20%, leaving more context window available for complex reasoning tasks.
*   **Text-to-SQL Agent Framework:** Flattening the hierarchical JSON structure into an ephemeral, relational SQLite database containing a `Classes` table and a `Methods` table. This allows a downstream LLM Agent to execute targeted SQL queries (e.g., `SELECT signature FROM Methods WHERE name = 'authenticate'`) to extract exact codebase facts instantly rather than reading raw text streams.