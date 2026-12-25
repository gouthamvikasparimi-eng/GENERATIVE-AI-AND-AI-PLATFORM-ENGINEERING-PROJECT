# FeeAssist — Fee Query Assistant

A responsive HTML/CSS/JavaScript frontend starter for the project:
**Fee Query Assistant Using RAG and Multilingual Tokenization**.

## Run the website
1. Extract the ZIP file.
2. Open `index.html` in a modern browser.
3. No build tools or package installation are required.

You can also open the folder in VS Code and use the Live Server extension.

## Included modules / screens
1. Student workspace and chat interface
2. Fee information
3. Document library upload interface
4. English / Telugu / Hindi response-language selector
5. Admin dashboard with project module status

## Important demo limitations
- Chat answers are safe demonstration responses, not real RAG answers.
- Uploaded files are only listed in the browser session. They are not sent to a server, parsed, embedded, or indexed.
- No real login/authentication is implemented.
- No official college fee data is included.
- The language selector demonstrates the interface and canned responses; it is not a full multilingual tokenizer/translation pipeline.

## Recommended backend integration
Create a Python Flask API with endpoints such as:
- `POST /api/documents` — receive and extract uploaded documents
- `POST /api/chat` — accept `{ "question": "...", "language": "en|te|hi" }`
- `GET /api/health` — backend health status

Suggested RAG pipeline:
1. Extract text from PDF/DOCX/TXT documents.
2. Split text into overlapping chunks.
3. Generate multilingual embeddings using a suitable Sentence Transformers model.
4. Store embeddings in FAISS or ChromaDB.
5. Retrieve relevant chunks for each question.
6. Pass retrieved context to an LLM with instructions to answer only from the sources.
7. Return the answer, language, and source document/page references.

Do not publish real fee amounts or deadlines until the system is connected to approved, current college documents.
