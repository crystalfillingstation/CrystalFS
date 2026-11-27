# Lightweight OpenJDK runtime for Render / Railway / Koyeb / Fly.io
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Copy application files
COPY . /app

# Compile Server
RUN javac Server.java || true

# Port exposed by cloud providers
ENV PORT=8080
EXPOSE 8080

CMD ["java", "Server"]
