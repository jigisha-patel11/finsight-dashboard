const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const port = 5500;
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".md": "text/plain"
};

http.createServer((request, response) => {
  const requestPath = request.url === "/" ? "index.html" : decodeURIComponent(request.url);
  const filePath = path.join(root, requestPath);

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    response.writeHead(200, { "Content-Type": types[path.extname(filePath)] || "text/plain" });
    response.end(data);
  });
}).listen(port, "127.0.0.1", () => {
  console.log(`FinSight is running at http://127.0.0.1:${port}`);
});
