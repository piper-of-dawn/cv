pipeline {
    agent { label 'built-in' }

    options {
        disableConcurrentBuilds()
        timeout(time: 35, unit: 'MINUTES')
    }

    parameters {
        string(name: 'CV_IMAGE', defaultValue: 'docker.io/piperofthedawn/tailor-cv@sha256:7ec9b83d4b0d50a0b055a982192decd540e03f2a92eabc953b1b518cac230815', description: 'Docker Hub image tag or digest')
    }

    environment {
        CV_IMAGE = "${params.CV_IMAGE ?: 'docker.io/piperofthedawn/tailor-cv:archmachine'}"
    }

    stages {
        stage('Pull CV API image from Docker Hub') {
            steps {
                sh '''
                    set -eu
                    test "$(hostname -s)" = archmachine
                    docker compose config --quiet
                    case "$CV_IMAGE" in
                        docker.io/piperofthedawn/tailor-cv:archmachine|docker.io/piperofthedawn/tailor-cv@sha256:*) ;;
                        *) printf '%s\\n' 'Choose the CV image from the configured Docker Hub repository'; exit 1 ;;
                    esac
                    docker pull "$CV_IMAGE"
                '''
            }
        }
        stage('Deploy on archmachine') {
            steps {
                withCredentials([
                    string(credentialsId: 'github-token', variable: 'CV_GITHUB_TOKEN'),
                    string(credentialsId: 'cv-api-token', variable: 'CV_API_TOKEN')
                ]) {
                    sh '''
                        set +x
                        sh deploy/tailor-cv/deploy.sh
                    '''
                }
            }
        }
        stage('Expose and verify HTTPS') {
            steps {
                sh 'sh deploy/tailor-cv/funnel.sh'
            }
        }
    }
}
