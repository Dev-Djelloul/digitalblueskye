# Machine du terminal : Node.js, Python et les outils courants, présents dès le démarrage.
FROM node:24-trixie-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
    bash-completion build-essential ca-certificates curl file git jq less nano openssh-client \
    python3 python3-pip python3-venv ripgrep sqlite3 tree unzip vim-tiny wget zip \
  && rm -rf /var/lib/apt/lists/*
# pip install sans environnement virtuel : la machine est jetable.
ENV PIP_BREAK_SYSTEM_PACKAGES=1 PIP_ROOT_USER_ACTION=ignore
WORKDIR /root
