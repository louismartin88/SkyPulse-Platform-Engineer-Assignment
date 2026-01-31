terraform {
  required_providers {
    digitalocean = {
      source = "digitalocean/digitalocean"
    }
  }
}

provider "digitalocean" {
  token = var.do_token
}

resource "digitalocean_droplet" "skypulse" {
  name   = "skypulse"
  region = "fra1"
  size   = "s-1vcpu-1gb"
  image  = "docker-20-04"

  ssh_keys = [var.ssh_fingerprint]
}

output "ip" {
  value = digitalocean_droplet.skypulse.ipv4_address
}
