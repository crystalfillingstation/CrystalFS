#!/bin/bash
echo "Starting Inventory Management Java Web Server..."
javac Server.java
if [ $? -ne 0 ]; then
    echo "Compilation failed."
    exit 1
fi
echo "Server starting at http://localhost:${PORT:-8080}"
java Server
