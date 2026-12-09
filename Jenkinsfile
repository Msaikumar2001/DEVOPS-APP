pipeline {
    agent any

    environment {
        IMAGE_NAME = 'devops-app'
        CONTAINER_NAME = 'devops-app'
        APP_PORT = '3000'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Test') {
            steps {
                sh 'docker build --target test -t ${IMAGE_NAME}:test .'
            }
        }
        stage('SonarQube Analysis') {
            steps {
                script {
                    def scannerHome = tool 'SonarScanner'
                    withSonarQubeEnv('SonarQube') {
                        sh "${scannerHome}/bin/sonar-scanner"
                    }
                }
            }
        }

        stage('Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('Build image') {
            steps {
                sh 'docker build --target runtime -t ${IMAGE_NAME}:${BUILD_NUMBER} .'
            }
        }

        stage('Deploy locally') {
            steps {
                sh 'existing=$(docker ps -aq --filter "name=^/${CONTAINER_NAME}$"); if [ -n "$existing" ]; then docker rm -f "$existing"; fi'
                sh 'docker run -d --restart unless-stopped --name ${CONTAINER_NAME} -p ${APP_PORT}:3000 ${IMAGE_NAME}:${BUILD_NUMBER}'
            }
        }
    }
}
