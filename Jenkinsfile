pipeline {
    agent { label 'archmachine' }

    options {
        disableConcurrentBuilds()
        timeout(time: 35, unit: 'MINUTES')
    }

    stages {
        stage('Build CV API image') {
            steps {
                sh '''
                    set -eu
                    test "$(hostname -s)" = archmachine
                    docker compose config --quiet
                    export CV_IMAGE="tailor-cv:$(git rev-parse --short=12 HEAD)"
                    docker build --tag "$CV_IMAGE" .
                '''
            }
        }
        stage('Deploy on archmachine') {
            steps {
                withCredentials([
                    file(credentialsId: 'cv-codex-auth-json', variable: 'CV_CODEX_AUTH_FILE'),
                    string(credentialsId: 'cv-github-token', variable: 'CV_GITHUB_TOKEN'),
                    string(credentialsId: 'cv-api-token', variable: 'CV_API_TOKEN')
                ]) {
                    sh '''
                        set +x
                        export CV_IMAGE="tailor-cv:$(git rev-parse --short=12 HEAD)"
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
