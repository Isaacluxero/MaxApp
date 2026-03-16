# systemd Setup

## Install the API service

```bash
# Copy env file
sudo mkdir -p /etc/maxapp
sudo cp packages/api/.env.example /etc/maxapp/api.env
sudo nano /etc/maxapp/api.env  # fill in real values

# Install unit file
sudo cp infra/systemd/maxapp-api.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable maxapp-api
sudo systemctl start maxapp-api

# Check logs
journalctl -u maxapp-api -f
```
