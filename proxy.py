import os
import json
import urllib.request
import traceback
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

PORT = 8000

class ProxyHandler(SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path.startswith('/api/gemini'):
            # Read request body
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                req_json = json.loads(post_data.decode('utf-8'))
                api_key = req_json.get('apiKey', '')
                payload = req_json.get('payload', {})
                
                # Forward request to Google Gemini API
                url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
                
                print(f"Proxying request to Google: {url}")
                google_req = urllib.request.Request(
                    url,
                    data=json.dumps(payload).encode('utf-8'),
                    headers={'Content-Type': 'application/json'},
                    method='POST'
                )
                with urllib.request.urlopen(google_req) as resp:
                    resp_data = resp.read()
                    
                # Respond to client
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(resp_data)
                print("Request proxying succeeded!")
                
            except urllib.error.HTTPError as e:
                print(f"Google API returned HTTP error: {e.code}")
                self.send_response(e.code)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(e.read())
                
            except Exception as e:
                print("Exception occurred in proxy:")
                traceback.print_exc()
                
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps({"error": {"message": str(e)}}).encode('utf-8'))
        else:
            super().do_POST()
            
    def do_OPTIONS(self):
        # Support CORS preflight
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

if __name__ == '__main__':
    # Change working dir to serve static files from this folder
    web_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(web_dir)
    
    # Enable reuse of port
    class ReusableHTTPServer(ThreadingHTTPServer):
        def server_bind(self):
            import socket
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            super().server_bind()
            
    server = ReusableHTTPServer(('127.0.0.1', PORT), ProxyHandler)
    print(f"NayePankh AI Local Server running on http://127.0.0.1:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server...")
        server.server_close()
