FROM python:3.10-slim

# Set working directory
WORKDIR /app

# Copy requirements and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy all project files
COPY . .

# Run the full pipeline by default
CMD ["sh", "-c", "python src/preprocess.py && python src/train.py && python src/evaluate.py"]
