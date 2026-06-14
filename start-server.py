#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""本地静态服务器：用于打开权限版页面。"""
from http.server import SimpleHTTPRequestHandler
from socketserver import TCPServer
from pathlib import Path
import os
import sys
import socket

HOST = "127.0.0.1"
PORT = 8888


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def is_port_in_use(port):
    """检查端口是否被占用"""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex((HOST, port)) == 0


def kill_process_on_port(port):
    """终止占用端口的进程"""
    import subprocess
    try:
        result = subprocess.run(
            ["netstat", "-ano"],
            capture_output=True,
            text=True
        )
        for line in result.stdout.split('\n'):
            if f":{port}" in line and "LISTENING" in line:
                parts = line.strip().split()
                if len(parts) >= 5:
                    pid = parts[-1]
                    print(f"[INFO] 发现占用端口 {port} 的进程 PID: {pid}")
                    subprocess.run(["taskkill", "/F", "/PID", pid],
                                   capture_output=True)
                    print(f"[INFO] 已终止进程 {pid}")
                    return True
    except Exception as e:
        print(f"[WARNING] 自动终止进程失败: {e}")
    return False


def main():
    root = Path(__file__).resolve().parent
    os.chdir(root)

    if is_port_in_use(PORT):
        print(f"[WARNING] 端口 {PORT} 已被占用")
        choice = input("是否尝试释放端口？(y/n): ").strip().lower()
        if choice == 'y':
            if kill_process_on_port(PORT):
                import time
                time.sleep(1)
                print(f"[INFO] 端口 {PORT} 已释放")
            else:
                print(f"[ERROR] 无法释放端口 {PORT}")
                sys.exit(1)
        else:
            print("[INFO] 用户取消操作")
            sys.exit(1)

    try:
        with TCPServer((HOST, PORT), Handler) as httpd:
            print(f"========================================")
            print(f"前端服务已启动")
            print(f"访问地址: http://{HOST}:{PORT}")
            print(f"登录页面: http://{HOST}:{PORT}/auth.html")
            print(f"按 Ctrl+C 停止服务")
            print(f"========================================")
            httpd.serve_forever()
    except OSError as e:
        if "Address already in use" in str(e) or "10048" in str(e):
            print(f"[ERROR] 端口 {PORT} 仍被占用，请手动关闭相关进程后重试")
        else:
            raise


if __name__ == "__main__":
    main()
