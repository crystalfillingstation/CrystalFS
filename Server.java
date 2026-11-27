import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;

/**
 * Pure Java HTTP Server & API for Inventory & Profit Management.
 * Zero external dependencies. Works on Java 8 through Java 25+.
 */
public class Server {

    private static final int DEFAULT_PORT = 8080;
    private static final String DATA_FILE = "inventory_data.json";
    private static final Map<String, String> MIME_TYPES = new HashMap<>();

    static {
        MIME_TYPES.put("html", "text/html; charset=UTF-8");
        MIME_TYPES.put("htm", "text/html; charset=UTF-8");
        MIME_TYPES.put("css", "text/css; charset=UTF-8");
        MIME_TYPES.put("js", "application/javascript; charset=UTF-8");
        MIME_TYPES.put("json", "application/json; charset=UTF-8");
        MIME_TYPES.put("png", "image/png");
        MIME_TYPES.put("jpg", "image/jpeg");
        MIME_TYPES.put("jpeg", "image/jpeg");
        MIME_TYPES.put("svg", "image/svg+xml");
        MIME_TYPES.put("ico", "image/x-icon");
    }

    public static void main(String[] args) throws IOException {
        // Read port from PORT env variable (Render, Railway, Heroku) or default
        int port = DEFAULT_PORT;
        String envPort = System.getenv("PORT");
        if (envPort != null && !envPort.trim().isEmpty()) {
            try {
                port = Integer.parseInt(envPort.trim());
            } catch (NumberFormatException ignored) {}
        }

        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);

        // API Endpoints
        server.createContext("/api/status", new StatusHandler());
        server.createContext("/api/backup", new BackupHandler());

        // Static Web Files Handler
        server.createContext("/", new StaticFileHandler());

        server.setExecutor(java.util.concurrent.Executors.newCachedThreadPool());
        server.start();

        System.out.println("======================================================");
        System.out.println("  INVENTORY & PROFIT MANAGEMENT - JAVA WEB SERVER");
        System.out.println("======================================================");
        System.out.println("  Server is live and listening on port: " + port);
        System.out.println("  Access URL: http://localhost:" + port);
        System.out.println("  API Status: http://localhost:" + port + "/api/status");
        System.out.println("======================================================");
    }

    // -------------------------------------------------------------------------
    // API: STATUS
    // -------------------------------------------------------------------------
    static class StatusHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCORS(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            String response = "{\"status\":\"ok\",\"service\":\"Inventory Manager Java Server\",\"version\":2}";
            byte[] bytes = response.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        }
    }

    // -------------------------------------------------------------------------
    // API: BACKUP GET & POST
    // -------------------------------------------------------------------------
    static class BackupHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCORS(exchange);
            String method = exchange.getRequestMethod().toUpperCase();

            if ("OPTIONS".equals(method)) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            Path dataPath = Paths.get(DATA_FILE);

            if ("GET".equals(method)) {
                if (!Files.exists(dataPath)) {
                    String emptyJson = "{\"items\":[],\"sales\":[],\"purchases\":[],\"expenses\":[]}";
                    byte[] bytes = emptyJson.getBytes(StandardCharsets.UTF_8);
                    exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
                    exchange.sendResponseHeaders(200, bytes.length);
                    try (OutputStream os = exchange.getResponseBody()) {
                        os.write(bytes);
                    }
                    return;
                }
                byte[] bytes = Files.readAllBytes(dataPath);
                exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
                exchange.sendResponseHeaders(200, bytes.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }
            } else if ("POST".equals(method)) {
                InputStream is = exchange.getRequestBody();
                ByteArrayOutputStream buffer = new ByteArrayOutputStream();
                byte[] temp = new byte[4096];
                int read;
                while ((read = is.read(temp)) != -1) {
                    buffer.write(temp, 0, read);
                }
                byte[] data = buffer.toByteArray();
                Files.write(dataPath, data);

                String resp = "{\"success\":true,\"message\":\"Database saved on server\"}";
                byte[] respBytes = resp.getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
                exchange.sendResponseHeaders(200, respBytes.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(respBytes);
                }
            } else {
                exchange.sendResponseHeaders(405, -1);
            }
        }
    }

    // -------------------------------------------------------------------------
    // STATIC FILE SERVER
    // -------------------------------------------------------------------------
    static class StaticFileHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String pathStr = exchange.getRequestURI().getPath();
            if (pathStr == null || pathStr.equals("/") || pathStr.isEmpty()) {
                pathStr = "/index.html";
            }

            // Normalize path to prevent directory traversal
            Path baseDir = Paths.get(".").toAbsolutePath().normalize();
            Path targetFile = baseDir.resolve(pathStr.startsWith("/") ? pathStr.substring(1) : pathStr).normalize();

            if (!targetFile.startsWith(baseDir) || !Files.exists(targetFile) || Files.isDirectory(targetFile)) {
                String notFound = "<h1>404 Not Found</h1>";
                byte[] bytes = notFound.getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().set("Content-Type", "text/html; charset=UTF-8");
                exchange.sendResponseHeaders(404, bytes.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }
                return;
            }

            // Determine content type
            String ext = "";
            String fileName = targetFile.getFileName().toString();
            int dotIdx = fileName.lastIndexOf('.');
            if (dotIdx != -1) {
                ext = fileName.substring(dotIdx + 1).toLowerCase();
            }
            String mime = MIME_TYPES.getOrDefault(ext, "application/octet-stream");

            byte[] bytes = Files.readAllBytes(targetFile);
            exchange.getResponseHeaders().set("Content-Type", mime);
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        }
    }

    private static void setCORS(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
    }
}
