from app import create_app
from app.api.task_api import register_routes
from app.repository.task_repository import TaskRepository
from app.service.bootstrap_service import BootstrapService
from app.service.task_service import TaskService
from app.config import PORT

app = create_app()
repository = TaskRepository()
service = TaskService(repository)
bootstrap = BootstrapService(repository, service)
bootstrap.load_seed_tasks()
register_routes(app, service)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=PORT, debug=False)
