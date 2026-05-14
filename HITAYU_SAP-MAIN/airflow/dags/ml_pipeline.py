from airflow import DAG
from airflow.operators.python import PythonOperator
from datetime import datetime, timedelta

default_args = {
    'owner': 'hitayu',
    'depends_on_past': False,
    'start_date': datetime(2023, 1, 1),
    'email_on_failure': False,
    'email_on_retry': False,
    'retries': 1,
    'retry_delay': timedelta(minutes=5),
}

dag = DAG(
    'hitayu_ml_pipeline',
    default_args=default_args,
    description='A simple ML pipeline for Hitayu',
    schedule_interval=timedelta(days=1),
)

def ingest_data():
    print("Ingesting data...")
    return "Data ingested"

def train_model():
    print("Training model...")
    return "Model trained"

def evaluate_model():
    print("Evaluating model...")
    return "Model evaluated"

def deploy_model():
    print("Deploying model...")
    return "Model deployed"

t1 = PythonOperator(
    task_id='ingest_data',
    python_callable=ingest_data,
    dag=dag,
)

t2 = PythonOperator(
    task_id='train_model',
    python_callable=train_model,
    dag=dag,
)

t3 = PythonOperator(
    task_id='evaluate_model',
    python_callable=evaluate_model,
    dag=dag,
)

t4 = PythonOperator(
    task_id='deploy_model',
    python_callable=deploy_model,
    dag=dag,
)

t1 >> t2 >> t3 >> t4
