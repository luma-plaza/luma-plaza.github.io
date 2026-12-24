"""Bật ComfyUI cục bộ, bỏ qua truy vấn WMI của Python (WMI trên máy này hay đứng, xem bộ nhớ may-wmi-dung).

Chạy bằng python nhúng của ComfyUI: python_embeded\\python.exe -s chay_comfy.py
"""
import os
import platform
import runpy
import sys


def _no_wmi(*_a, **_k):
    raise OSError("bỏ qua WMI")


platform._wmi_query = _no_wmi
ROOT = r"C:\LUMALab\AI\ComfyUI_windows_portable\ComfyUI"
os.chdir(ROOT)
sys.path.insert(0, ROOT)
sys.argv = [os.path.join(ROOT, "main.py"), "--windows-standalone-build", "--listen", "127.0.0.1", "--port", "8188",
            "--disable-auto-launch"]
runpy.run_path(sys.argv[0], run_name="__main__")
