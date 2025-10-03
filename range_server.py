"""
Range-capable static server.
Usage: python range_server.py [port]
This server supports HTTP Range requests so browsers can seek and buffer media efficiently.
"""
import os
import re
import sys
from http.server import SimpleHTTPRequestHandler
from socketserver import TCPServer


class RangeRequestHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        path = self.translate_path(self.path)
        # If path is a directory, delegate to parent (which will serve index or listing)
        if os.path.isdir(path):
            return super().send_head()

        ctype = self.guess_type(path)
        try:
            f = open(path, 'rb')
        except OSError:
            self.send_error(404, 'File not found')
            return None

        try:
            fs = os.fstat(f.fileno()).st_size
        except Exception:
            fs = None

        range_header = self.headers.get('Range')
        if range_header and fs is not None:
            m = re.match(r'bytes=(\d+)-(\d*)', range_header)
            if m:
                start = int(m.group(1))
                end = int(m.group(2)) if m.group(2) else fs - 1
                if start >= fs:
                    self.send_error(416, 'Requested Range Not Satisfiable')
                    f.close()
                    return None
                self.send_response(206)
                self.send_header('Content-type', ctype)
                self.send_header('Accept-Ranges', 'bytes')
                self.send_header('Content-Range', f'bytes {start}-{end}/{fs}')
                self.send_header('Content-Length', str(end - start + 1))
                self.end_headers()
                f.seek(start)
                return f

        # No Range header or unable to determine size
        if fs is not None:
            self.send_response(200)
            self.send_header('Content-type', ctype)
            self.send_header('Content-Length', str(fs))
            self.send_header('Accept-Ranges', 'bytes')
            self.end_headers()
            return f

        # Fallback
        self.send_response(200)
        self.send_header('Content-type', ctype)
        self.end_headers()
        return f


if __name__ == '__main__':
    port = 8000
    if len(sys.argv) > 1:
        try:
            port = int(sys.argv[1])
        except Exception:
            pass

    with TCPServer(('', port), RangeRequestHandler) as httpd:
        print(f'Serving at http://localhost:{port}')
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print('\nShutting down server')
            httpd.server_close()
