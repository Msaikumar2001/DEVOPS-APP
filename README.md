# Little Market: Docker + Jenkins practice

A tiny ecommerce-style storefront with a product catalog, a browser-side cart, and a demo-only checkout message. It has no database, accounts, or payment processing. The main goal is to practice writing a `Dockerfile` and a `Jenkinsfile`.

**GitHub repository:** <https://github.com/Msaikumar2001/DEVOPS-APP>

## What you need

- Docker Desktop for Windows, using Linux containers and the WSL 2 backend
- Git for Windows
- A GitHub account with access to the repository above
- A browser

The app and Jenkins run as Docker containers. The Jenkins container is given access to Docker Desktop's Docker socket so the pipeline can build and run the app image. Anyone who can control this Jenkins instance can control the local Docker engine; use this setup only for local practice and do not expose Jenkins to the internet.

## 1. Put the project in your GitHub repository

Open PowerShell in this project folder. If you have not configured Git on this computer yet, set your author details first:

```powershell
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

The repository is currently empty. Initialize this folder and push the starter project:

```powershell
git init -b main
git add .
git commit -m "Add ecommerce Docker and Jenkins practice app"
git remote add origin https://github.com/Msaikumar2001/DEVOPS-APP.git
git push -u origin main
```

GitHub will ask you to authenticate if Git Credential Manager is not already configured.

## 2. Run the app directly in Docker

From the project folder:

```powershell
docker build --target runtime -t devops-app:local .
docker run --rm --name devops-app -p 3000:3000 devops-app:local
```

Open <http://localhost:3000>. The health endpoint is <http://localhost:3000/health>. Stop the foreground container with `Ctrl+C`.

The Dockerfile's `test` stage runs the built-in Node test suite. The `runtime` stage is based on the small `node:22-alpine` image and runs as the non-root `node` user.

## 3. Start Jenkins in Docker Desktop

The Compose file builds a Jenkins image that includes the Docker CLI, persists Jenkins data in a named volume, and mounts the local Docker socket. This makes the pipeline able to build and start the ecommerce container on Docker Desktop.

```powershell
docker compose up -d --build jenkins
docker exec demo-jenkins cat /var/jenkins_home/secrets/initialAdminPassword
```

Copy the printed one-time password, open <http://localhost:8080>, unlock Jenkins, and install the suggested plugins. The suggested plugins include Pipeline and Git support.

If Jenkins reports a permission error accessing `/var/run/docker.sock`, check its group ID from PowerShell:

```powershell
docker exec demo-jenkins stat -c "%g" /var/run/docker.sock
```

Set that numeric value before rebuilding/restarting Compose. For example, replace `0` with the value reported above:

```powershell
$env:DOCKER_GID = "0"
docker compose up -d --build --force-recreate jenkins
```

## 4. Create the Jenkins pipeline job

1. In Jenkins, select **New Item**, enter `devops-app`, choose **Pipeline**, and select **OK**.
2. Under **Pipeline**, set **Definition** to **Pipeline script from SCM**.
3. Set **SCM** to **Git**, and set **Repository URL** to `https://github.com/Msaikumar2001/DEVOPS-APP.git`.
4. Set **Branch Specifier** to `*/main` and **Script Path** to `Jenkinsfile`.
5. Select **Save**, then **Build Now**.

For a private repository, add a GitHub access credential in Jenkins and select it in the job's SCM settings. Do not put a token in the `Jenkinsfile` or repository.

The pipeline checks out the source, runs the test stage in Docker, builds a versioned image, replaces the local `devops-app` container, and publishes it on port 3000. Check the build's **Console Output**, then open <http://localhost:3000>.

## 5. Push a change and rebuild

After editing the app or pipeline, push the change:

```powershell
git add .
git commit -m "Describe your change"
git push
```

Then select **Build Now** again in Jenkins. To stop Jenkins but keep its configuration, run `docker compose down`. To stop Jenkins and permanently remove its saved configuration, run `docker compose down -v`.

## Pipeline flow

```text
GitHub main branch
       |
       v
Jenkins checkout -> Docker test stage -> Docker runtime image -> local container on :3000
```
