"""Docker healthcheck script."""
import sys
import urllib.request


def main():
    try:
        req = urllib.request.Request("http://localhost:8000/api/v1/health")
        with urllib.request.urlopen(req, timeout=5) as resp:
            if resp.status == 200:
                sys.exit(0)
    except Exception:
        pass
    sys.exit(1)


if __name__ == "__main__":
    main()
