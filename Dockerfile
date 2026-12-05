FROM python:3.10-slim

WORKDIR /app

# Install dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    curl \
    wget \
    libffi-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
RUN pip install --no-cache-dir \
    requests \
    python-dotenv \
    fastapi \
    uvicorn[standard] \
    docker-compose \
    llama-cpp-python

# Copy project files
COPY . .

# Install MCP connectors
RUN pip install -r requirements.txt

# Build MCP connectors if needed
RUN pip install mcp

# Expose port
EXPOSE 8000

# Run the application
CMD ["python", "-m", "backend.main"]