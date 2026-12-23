# Beauty Code

Georgian product storefront built with React, TanStack Start, SQLite, and Tailwind CSS. Customers browse products and contact the shop through chat. There is no checkout or customer-account system.

- [Promotional media](#promotional-media)
- [Local development](#local-development)
- [Application architecture](#application-architecture)
- [Production deployment](#production-deployment)
- [Releases and infrastructure updates](#releases-and-infrastructure-updates)
- [Backups and recovery](#backups-and-recovery)
- [Image storage and Cloudinary](#image-storage-and-cloudinary)
- [Troubleshooting](#troubleshooting)

## Promotional media

### Promo image

Georgian promotional image featuring the storefront and the captured Lighthouse scores.

<img width="1672" height="941" alt="beautycode-promo-ka" src="https://github.com/user-attachments/assets/7e163516-3379-4a35-9de6-e1c8c1a69900" />

### Promo video

https://github.com/user-attachments/assets/a44e55ab-4551-4b4e-b235-a11089eb43df

13.8-second, 1080p tour of the actual website with Georgian captions, smooth page transitions, gentle music, and a 2-second social links end card.

## Local development

Use Node 26.13 and pnpm 12.16.1. Run commands from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open <http://localhost:3000> to browse the local catalog.

| Behavior | Development                   | Production with Docker Compose                                |
| -------- | ----------------------------- | ------------------------------------------------------------- |
| Database | `data-dev/beautycode.db`      | Host `./data/beautycode.db`, mounted as `/data/beautycode.db` |
| Backup   | Local `data-dev/backups/*.db` | Upload to S3; local snapshot removed after success            |

Vite sets `NODE_ENV=development`. Local backups need no AWS credentials. The default database and local backups are kept under the ignored `data-dev/` directory; set `DB_PATH` to override the database location. To discard development catalog changes, stop the dev server and run:

```sh
pnpm clean:dev
```

This removes `data-dev/`, including its database, backups, and any legacy local uploads. It does not touch production's `data/` directory or Cloudinary assets. Remove custom development files outside `data-dev/` separately. Use the same `DB_PATH` for dev, backup, and restore commands; never point development at the production database.

### Schema and reset

[`migrations/0001_init.sql`](migrations/0001_init.sql) creates the complete schema and seeds six products and four categories with Cloudinary image URLs. Existing databases keep their saved image URLs when the seed SQL changes. Migrations run when the database is first opened; applied migrations never run again. For future schema changes, add a numbered migration instead of editing an applied one.

The database uses the consolidated schema baseline with numbered migrations. Databases and snapshots from before consolidation use a different schema history. To reset the disposable development catalog, stop the dev server and remove all development data:

```sh
pnpm clean:dev
```

This removes the dev database, its SQLite sidecars, local backups, and any legacy files under `data-dev/`. It does not touch production data or Cloudinary assets. Do not use it for production recovery; use [snapshot restore](#restore-a-snapshot).

### Local backup and restore

After visiting the app once to initialize the database:

```sh
pnpm backup:dev
```

Stop the app before restoring. Substitute the actual filename printed by the backup command:

```sh
pnpm restore:dev data-dev/backups/beautycode-TIMESTAMP-ID.db --replace
```

For a custom development database, prefix `pnpm dev`, `pnpm backup:dev`, and `pnpm restore:dev` with the same `DB_PATH=...`. The CLI creates a safety copy before replacing an existing database. Snapshots contain catalog data and image references, not image files.

### Checks

```sh
pnpm typecheck
pnpm exec biome check src scripts tests
pnpm test
pnpm build
```

Terraform checks used in GitHub Actions can also be run locally:

```sh
terraform fmt -check -recursive infra/terraform
terraform -chdir=infra/terraform init -backend=false
terraform -chdir=infra/terraform validate
```

Tests use temporary or in-memory databases. Builds may emit upstream `use client` bundler warnings. When running a bundled server outside Docker, set `MIGRATIONS_DIR` to the absolute path of the checkout's `migrations` directory.

## Application architecture

```mermaid
flowchart TD
    Routes["TanStack Start routes"] --> Public["Storefront queries"]
    Public --> Reads["Public product and category reads"]
    Reads --> DB[("SQLite: catalog, image references, and search")]
    DB --> Snapshot["SQLite backup CLI"]
    Snapshot --> BackupBucket[("S3 backups")]
```

Catalog and sitemap queries include published products across all categories. Preorder products remain visible, and out-of-stock products appear with the order button disabled.

SQLite triggers keep full-text search synchronized with catalog changes.

| Location                            | Responsibility                                                          |
| ----------------------------------- | ----------------------------------------------------------------------- |
| `src/routes/`                       | Pages, loaders, and HTTP endpoints                                      |
| `src/components/ui/`                | Shared primitives on native elements (`dialog`, `details`, `select`)    |
| `src/server/`                       | Database reads, migrations, snapshots, and S3 backups                   |
| `src/styles.css`, `src/styles/`     | Tokens, base, one file per surface, and motion                          |
| `migrations/`                       | Versioned SQL schema and initial catalog                                |
| `scripts/`                          | SQLite backup and restore CLI; `backup.sh` and `deploy.sh` for the host |
| `infra/terraform/`                  | VPC, EC2 host, instance role, Elastic IP, and S3 backups bucket         |
| `docker-compose.yaml`, `Dockerfile` | Production containers and app build                                     |
| `nginx.conf`                        | TLS, proxying, and local image delivery                                 |
| `tests/`                            | Catalog, backup, search, and SEO checks                                 |

Styles are layered: `tokens.css` and `base.css` first, then one file per surface (`controls`, `layout`, `home`, `catalog`, `product`, `pages`) in the `components` cascade layer. Tailwind utilities on an element always override them. All movement lives in `motion.css`, under `prefers-reduced-motion: no-preference`; scroll effects move things but never hide them, so nothing waits for a scroll to appear. `forced-colors.css` keeps selected states visible in high-contrast modes. Links that look like buttons use `buttonClass()` from `ui/button.tsx`. Edit route files rather than generated `src/routeTree.gen.ts`.

### Storefront and font loading

A compact sticky header stays above every page. The homepage opens on a full-width stage showing one featured epilator at a time; picking the other recolours the scene. Every product owns one backdrop colour (`src/lib/product-tone.ts`, colours in `tokens.css`) used in the hero, cards, chooser, category rows, and product page, so product photos should be cutouts with a transparent background: `--studio-light` lights the backdrop and `--product-shadow` follows the cutout's outline. Category rows show a product from each category. The epilator chooser lists both models' specifications side by side from the same catalog data; naming a priority highlights the row that answers it and the better model. Service links, featured products, categories, guidance, and FAQs follow. The hero selection is independent of the six featured products.

The catalog uses two product columns on common phone widths and adapts to a single column for narrow screens or enlarged text. Category shortcuts and native sorting simplify browsing; the optional price limit is applied on form submission. Header search opens and focuses the catalog search field. Category pages with one or two products use larger cards, and every category and product page ends with other products. Product pages set numeric features as large figures (`src/lib/product-facts.ts` reads them from the feature list, so write features as "9 დონე" or "5-წლიანი გარანტია"), put the order button under the price, link to the delivery and return conditions, and explain how ordering by chat works (`src/data/order-steps.ts`, kept in step with the delivery policy); mobile pages also show a fixed order bar, only while the main order button is off screen, with space reserved for the chat launcher. Sale prices remain larger than crossed-out original prices in every context.

The mobile menu closes on browser Back before navigating away, and the header can wrap when text is enlarged. Form controls keep a visible border against the rose and cream surfaces.

Chat buttons show a connecting state and prevent duplicate product messages while an opening request is pending. Chat still starts loading automatically after one second and loads immediately on an earlier click. Customer reviews and demo media should use approved real content; an analytics destination and order-completion integration are needed before reporting conversion data.

The storefront pairs two self-hosted variable fonts: Noto Serif Georgian for headings and Google Sans for everything else, including the lari sign (`₾`). `src/styles/tokens.css` sets the type scale and loads them by script with `font-display: swap`; the root route preloads the three files used above every fold. See [`src/assets/fonts/README.md`](src/assets/fonts/README.md) for subsets and licenses. In the catalog, cards glide to their new places after a filter or sort.

Route loaders rely on the router's own cache with a 30-second freshness window, which also reuses intent preloads. Categories are read once by the root route; category and product routes reuse that read while their products load in parallel.

Catalog filters use URL search parameters, and text searches run against SQLite FTS. The Crisp SDK is imported when chat loading starts; featured images below the homepage hero stay lazy.

Measure page performance against a production build using `pnpm build` followed by `pnpm preview`, rather than the Vite development server. Development serves unoptimized CSS and additional tooling; its transfer sizes and request timings do not represent production. When previewing outside Docker, set `MIGRATIONS_DIR` to the absolute path of the checkout's `migrations` directory.

## Production deployment

The deployment uses one EC2 host and one app process. SQLite and legacy uploads live on the host disk, outside the containers. Cloudinary serves remote product images. Recreating containers preserves the local data; replacing the EC2 instance requires database recovery. The app is a single-host deployment without a load balancer or automatic failover; Cloudinary handles image delivery separately.

```mermaid
flowchart LR
    Customer["Customer browser"] -->|"HTTPS: domain A record points to Elastic IP"| Proxy
    subgraph Host["EC2: Amazon Linux 2023 / t3.small"]
        Proxy["nginx: public ports 80 and 443"] -->|"Private Compose network: app:3000"| App["Node 26 / TanStack Start"]
        Proxy -->|"/uploads/ read-only"| Disk
        App -->|"/data bind mount"| Disk[("Encrypted EBS: database and legacy uploads")]
        Role["EC2 instance role / IMDSv2"] -.->|"Temporary AWS credentials"| App
        Cron["Daily backup script"] --> Disk
    end
    Cron -->|"DB snapshots and legacy image sync"| Backups[("Private S3 backups bucket")]
    Customer -->|"Optimized images"| Cloudinary["Cloudinary delivery"]
    App -->|"Backup CLI"| Backups
    Operator["Operator / Session Manager"] -.-> Host
```

nginx serves the website through the app and legacy `/uploads/` files from disk. Cloudinary serves remote product images. The app's port 3000 is not published on the host.

### 1. Prepare AWS and DNS inputs

Use an AWS account with permission to create VPC, EC2, IAM, and S3 resources. Set a budget alert before deploying. You need AWS credentials and control of the website domain's DNS records. Terraform creates the VPC and subnet, so you do not need to find or supply VPC, subnet, or instance IP IDs.

### 2. Create the infrastructure with Terraform

Install Terraform 1.17.1 or newer and configure AWS credentials using the AWS CLI profile, environment, or another standard provider method. From the repository root:

```sh
cd infra/terraform
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars and set the real domain.
terraform init
terraform fmt -check
terraform validate
terraform plan -out=beautycode.tfplan
terraform apply beautycode.tfplan
terraform output -raw public_ip
terraform output -raw instance_id
terraform output -raw backups_bucket
```

Terraform provisions its own public VPC, subnet, internet gateway, route, security group, EC2 host, Elastic IP, Session Manager role, and encrypted/versioned S3 backup bucket. EC2 user data installs Docker, Git, cron, and swap; the Amazon Linux 2023 AMI supplies AWS CLI v2. Terraform does not deploy application code or create DNS records because DNS may be hosted outside AWS. Record the three output values: add a DNS A record for `public_ip`, use `instance_id` to connect with Session Manager, and set `.env`'s `S3_BACKUPS_BUCKET` to `backups_bucket`. Set `AWS_REGION` to `aws_region` from `terraform.tfvars`. `instance_type` defaults to `t3.small` and `root_volume_size` defaults to 30 GiB; both can be changed in `terraform.tfvars`. App deployment, TLS certificates, certificate renewal, and scheduled backups are configured in the following steps, not by Terraform.

The bucket name includes the AWS account and region to avoid the old fixed global name. Terraform uses local state at `infra/terraform/terraform.tfstate`; back it up securely and keep it private so later plans can track the resources it created. Do not delete the state or run `terraform destroy` against a live site. This configuration creates replacement infrastructure and does not adopt or migrate resources from an existing CloudFormation stack. If a CloudFormation stack already exists, do not apply this configuration until you have planned the migration and data recovery; applying it as-is can create duplicate infrastructure, and the new bucket will not contain old backups. Only ports 80 and 443 are open inbound; administer through Session Manager. IMDSv2 is required.

### 3. Prepare the EC2 host

Connect using the EC2 console's **Connect → Session Manager**. Wait for first boot to finish, then verify the services:

```sh
sudo cloud-init status --wait
sudo systemctl status docker crond
```

Terraform's user data installs Docker, Git, cron, and swap. The Amazon Linux 2023 AMI includes AWS CLI v2. Install the [Docker Compose CLI plugin](https://docs.docker.com/compose/install/linux/) for all users so `sudo docker compose` works. Install Certbot using a method appropriate for the host; the [Certbot Python virtual-environment instructions](https://certbot.eff.org/instructions?os=pip&ws=nginx) are one option. This deployment uses `certonly`, not Certbot's automatic nginx configuration, because nginx runs inside Docker.

Verify the tools and the swap file before continuing:

```sh
sudo docker compose version
sudo certbot --version
git --version
aws --version
swapon --show
```

Clone the repository and check out the release you intend to deploy:

```sh
sudo mkdir -p /srv/beautycode
sudo chown "$(id -u):$(id -g)" /srv/beautycode
git clone <REPOSITORY_URL> /srv/beautycode
cd /srv/beautycode
git checkout <RELEASE_TAG_OR_COMMIT>
chmod +x scripts/*.sh
mkdir -p data/uploads
sudo chown -R 1000:1000 data
```

Replace the angle-bracket placeholders before running these commands. The app container runs as UID 1000, which must be able to write the host data directory. Create `data/uploads` for the nginx mount and legacy image backups.

### 4. Configure the application and DNS

On a fresh checkout only:

```sh
cp .env.example .env
chmod 600 .env
```

Edit `.env` with your real `DOMAIN` and the Terraform outputs recorded in step 2. Replace the `S3_BACKUPS_BUCKET` placeholder with the recorded `backups_bucket` value. Preserve `.env` when updating releases.

| Variable                     | Example / source            | Purpose                                                |
| ---------------------------- | --------------------------- | ------------------------------------------------------ |
| `DOMAIN`                     | `beautycode.com.ge`         | nginx hostname; Compose derives the app's HTTPS origin |
| `AWS_REGION`                 | Terraform `aws_region`      | Same region as the infrastructure                      |
| `S3_BACKUPS_BUCKET`          | Terraform `backups_bucket`  | Database snapshots and legacy image backups            |
| `DB_PATH`                    | `/data/beautycode.db`       | SQLite file; set by Compose                            |
| `MIGRATIONS_DIR`             | `/app/migrations` in Docker | SQL directory inside the container                     |
| `FACEBOOK_PAGE_ID`           | Facebook page settings      | Optional; page whose reviews the home page shows       |
| `FACEBOOK_PAGE_ACCESS_TOKEN` | Meta developer app          | Optional; long-lived Page token, server-only           |
| `FACEBOOK_APP_SECRET`        | Meta developer app          | Optional; adds `appsecret_proof` to Graph API calls    |

Facebook reviews are optional. With `FACEBOOK_PAGE_ID` and `FACEBOOK_PAGE_ACCESS_TOKEN` set, the server reads the page's overall rating and recommendations from the Graph API (`pages_read_user_content` permission), keeps positive ones with written text, and shows them on the home page with first name and initial only. It also adds the rating to `/llms.txt`. Results are cached in memory for 6 hours and refreshed in the background; if Facebook fails, the last good result stays up, and with no data the section is hidden. The site never shows placeholder reviews. Generate the token for the page in a Meta developer app and exchange it for a long-lived Page token; never prefix it with `VITE_`.

Set `VITE_CRISP_WEBSITE_ID=58954312-2322-4477-a9b3-21af29c98ff1` in `.env` for the Crisp chat widget. This is a public website identifier, not a secret. The official `crisp-sdk-web` package starts loading the widget automatically 1 second after the storefront mounts, without opening the conversation. Clicking a chat button loads it immediately if needed; product chat buttons send the product name, current price, and URL into the conversation. General contact buttons only open chat. Compose passes the identifier into the frontend build, so rebuild the image after changing it. No private Crisp API key is needed or exposed.

The one-second timer starts loading the SDK; it does not guarantee the launcher is visible within one second. Rendering depends on the visitor’s connection and Crisp initialization. It is a practical default for this chat-based ordering flow, not a proven universal optimum. Keep click-to-load immediate and compare live-site LCP, interaction responsiveness, chat-ready time, and completed orders before increasing the delay. [Crisp’s performance guidance](https://help.crisp.chat/en/article/how-is-crisp-optimised-to-not-slow-down-your-websites-loading-1wfqufw/) recommends measuring before deferring further; [Google’s third-party loading guidance](https://web.dev/articles/efficiently-load-third-party-javascript) explains asynchronous and deferred loading.

The server validates its environment on the first request. Compose derives `SITE_URL` and the build's `VITE_SITE_URL` from `DOMAIN` and passes `AWS_REGION`, `S3_BACKUPS_BUCKET`, and any configured Facebook settings to the app. Compose sets `NODE_ENV`, `HOST`, `PORT`, `DB_PATH`, and `MIGRATIONS_DIR` in the container. Changing `DOMAIN` updates nginx and the app's canonical origin on the next build and restart.

Use the instance role rather than adding AWS access keys to `.env`. Set the domain's A record to `terraform output -raw public_ip`. Configure only DNS records for addresses this host actually serves; a stale AAAA record can send clients and certificate validation to another host.

### 5. Issue the first certificate and start containers

Wait for DNS to point to the Elastic IP. With port 80 free, run on EC2:

```sh
cd /srv/beautycode
sudo certbot certonly --standalone -d beautycode.com.ge
sudo mkdir -p /var/www/html
sudo docker compose config --quiet
sudo docker compose up -d --build
sudo docker compose ps
sudo docker compose exec -T nginx nginx -t
curl --fail https://beautycode.com.ge/healthz
```

Use your actual domain throughout. The certificate must exist before nginx starts because its configuration references `/etc/letsencrypt/live/DOMAIN/`. Expected health response: `{"status":"ok"}`.

```mermaid
sequenceDiagram
    participant Operator
    participant Certbot
    participant Compose
    participant App
    participant DB as SQLite
    participant Nginx
    Operator->>Certbot: Issue certificate using free port 80
    Operator->>Compose: up -d --build
    Compose->>App: Start Node container
    Compose->>App: Poll /healthz
    App->>DB: Open database and apply pending migrations
    DB-->>App: Ready
    App-->>Compose: Healthy
    Compose->>Nginx: Start HTTPS proxy
    Nginx-->>Operator: Storefront available over HTTPS
```

The nginx container renders `nginx.conf` with `DOMAIN` on startup. `NGINX_ENVSUBST_FILTER` preserves nginx's own `$host` and `$request_uri` variables. The app health check exercises the database before nginx starts.

Verify that the storefront and product photos load over HTTPS. Run `./scripts/backup.sh` to verify that the host can write to the backup bucket.

### 6. Configure certificate renewal

After nginx starts, use its shared ACME webroot for future renewals:

```sh
sudo certbot reconfigure --cert-name beautycode.com.ge --webroot -w /var/www/html
sudo certbot renew --dry-run
```

Configure a Certbot deploy hook that reloads nginx after a successful renewal. Save this as `/etc/letsencrypt/renewal-hooks/deploy/beautycode-nginx` and make it executable:

```sh
#!/bin/sh
set -eu
cd /srv/beautycode
/usr/bin/docker compose exec -T nginx nginx -s reload
```

Enable the renewal timer or scheduled job provided by your Certbot installation. If the installation method does not create one, add a root cron job (adjust the executable path returned by `command -v certbot`):

```cron
17 2,14 * * * /usr/local/bin/certbot renew --quiet
```

Use one renewal schedule. Mounting the entire `/etc/letsencrypt` directory makes renewed certificate files available in nginx; the deploy hook reloads them into the running process.

### 7. Schedule backups

Add the daily backup to root's crontab (`sudo crontab -e`). The schedule uses the host timezone:

```cron
0 3 * * * /srv/beautycode/scripts/backup.sh >> /var/log/beautycode-backup.log 2>&1
```

Check the log after the first run and rotate it. See [Backups and recovery](#backups-and-recovery).

## Releases and infrastructure updates

For an application release, run from the EC2 checkout:

```sh
cd /srv/beautycode
./scripts/deploy.sh <RELEASE_TAG_OR_COMMIT>
```

The script backs up the database and legacy local images, checks out the release, builds the app image, and tests the new nginx template with the host certificates. If either check fails, it restores the previous checkout. After both checks pass, it recreates the services so nginx renders the release's configuration, then polls `/healthz`. Expect a brief interruption during the restart. Terraform provisions 2 GiB of swap for the on-host build on `t3.small`.

To roll back, run the script with the previous tag or commit, which it prints when it finishes or fails. Review schema migrations before release; rolling back code alone may not work after a schema change. Restore a snapshot compatible with the rollback release if needed.

Review `terraform plan` before infrastructure updates. The configuration ignores changes to the AMI and user data, so it will not automatically replace the host when the latest AMI changes. If you intentionally replace the instance, Terraform retains its root EBS disk but does not attach that disk to the replacement. The new host starts with an empty data directory; restore the database and any legacy images from S3 before serving traffic. Cloudinary assets remain remote. Retained disks and buckets continue to incur charges until explicitly removed.

Do not run independent writable copies of the same catalog behind the same domain.

## Backups and recovery

`scripts/backup.sh` snapshots the **database** to S3 and syncs **legacy local images** from `data/uploads/`. It does not back up Cloudinary assets. Cloudinary asset retention and recovery must be managed separately from these database backups:

```sh
cd /srv/beautycode
./scripts/backup.sh
```

```mermaid
flowchart LR
    DB[("Live SQLite, including WAL writes")] -->|"SQLite backup API"| Local["/data/backups/unique-name.db"]
    Local --> Upload{"S3 upload"}
    Upload -->|"Success"| S3[("backups/unique-name.db")]
    S3 --> Cleanup["Remove local snapshot"]
    Upload -->|"Failure"| Keep["Keep local snapshot for recovery"]
    Images[("data/uploads")] -->|"aws s3 sync, no delete"| S3Img[("uploads/")]
```

SQLite snapshots include the catalog, image references, search data, and any historical audit records stored in the database. Back up image files, `.env`, and certificates separately. S3 lifecycle rules expire database snapshots (`backups/`) after 30 days and noncurrent versions after 30 noncurrent days. Legacy images under `uploads/` are never expired. Development snapshots remain local until manually removed.

To write only an explicit local database export without uploading it:

```sh
sudo docker compose exec -T app node scripts/backup.ts /data/export.db
```

Existing output files are never overwritten. Monitor `/var/log/beautycode-backup.log` for failures. Scheduling and monitoring are not created by Terraform. Database backups preserve Cloudinary URLs, but cannot recover a deleted Cloudinary asset.

### Restore a snapshot

Choose the actual S3 key printed by a successful backup or view it in the S3 console. The app role can read and write backup objects, and can list only the `uploads/` prefix.

Stop the app to prevent concurrent writes, restore the database using the built app image, then restore legacy local images if your catalog still uses them:

```sh
cd /srv/beautycode
set -a; . ./.env; set +a
sudo docker compose stop app
sudo docker compose run --rm --no-deps app \
  node scripts/restore.ts s3:backups/beautycode-TIMESTAMP-ID.db --replace

# Only needed for legacy /uploads/ images.
mkdir -p data/uploads
aws s3 sync "s3://${S3_BACKUPS_BUCKET}/uploads/" ./data/uploads --region "$AWS_REGION"
sudo chown -R 1000:1000 data/uploads
# Restart after the database and any required legacy images are restored.
sudo docker compose up -d app
curl --fail https://beautycode.com.ge/healthz
```

For a local export, replace the `s3:...` source with `/data/export.db`. Restore validates integrity, foreign keys, required tables, and schema version before touching the destination. It saves an existing database as `*.before-restore-*.db` before replacement. SQLite handles WAL files; do not manually copy or delete live database sidecars during recovery.

For a lost or replacement host, repeat host setup, restore `.env`, obtain certificates, and build the app image. Restore the compatible snapshot and any legacy images into the data mount before starting the stack. Do a restore drill once in a while: restore the latest snapshot into an isolated `DB_PATH` and open it.

## Image storage and Cloudinary

Product images are loaded from the URLs in SQLite. For Cloudinary images, the
storefront generates responsive URLs with automatic format and quality, preserves
the asset version, and requests JPEG for social previews. For local image URLs,
nginx serves existing files from `data/uploads/` at `/uploads/`.

## Troubleshooting

Start with these commands from the EC2 checkout:

```sh
sudo docker compose ps
sudo docker compose logs --tail=100 app nginx
sudo docker compose exec -T nginx nginx -t
```

| Symptom                                           | Check                                                                                                                                              |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/healthz` returns 503 or app is unhealthy        | App logs, `data/` ownership (UID 1000), migration directory, and database version                                                                  |
| New baseline rejects the local database           | Stop the local app and reset the disposable old database; do not relabel its schema version                                                        |
| nginx cannot start                                | Certificate paths, `DOMAIN`, and whether ports 80/443 are already occupied                                                                         |
| 502 after restarting the app                      | App health and logs; nginx resolves the Compose service name periodically                                                                          |
| Session Manager cannot connect                    | Instance profile, SSM agent, subnet route, and outbound access to SSM endpoints                                                                    |
| Cloudinary image fails to load                    | Check the stored URL's cloud name, public ID, asset version, and delivery access; existing databases retain their saved URLs when seed SQL changes |
| Legacy `/uploads/` image returns 403 or 404       | Check the file, nginx mount, and read permissions in `data/uploads/`                                                                               |
| Backup fails                                      | S3 bucket/region, role credentials, `aws` on the host, and free disk space; failed uploads leave local snapshots                                   |
| Build is killed on `t3.small`                     | Confirm swap with `swapon --show`; if missing, review the instance's user data or use `t3.medium`                                                  |
| Certificate renewal fails                         | DNS, port 80 access, shared webroot, renewal schedule, and deploy hook                                                                             |
| Hydration warning mentions `data-protonpass-form` | Test with the password-manager extension disabled or in a clean browser profile                                                                    |
