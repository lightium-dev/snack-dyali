# Snack Backend MVC Class Diagram

This diagram describes the MVC structure of the `snack-backend` module.

```mermaid
classDiagram
    class App {
      +startServer()
      +GET /
      +use('/api/plats', platRoutes)
      +use('/docs', apiReference)
    }

    class SequelizeDB {
      +authenticate()
      +sync()
    }

    class Plat {
      +id: Integer
      +nom: String
      +prix: Decimal
      +categorie: String
      +disponible: Boolean
      +created_at: DateTime
      +findAll()
      +findByPk(id)
      +create(data)
      +update(data)
      +destroy()
    }

    class PlatController {
      +getAllPlats(req, res)
      +getPlatById(req, res)
      +createPlat(req, res)
      +updatePlat(req, res)
      +deletePlat(req, res)
    }

    class PlatRoutes {
      +GET /
      +GET /:id
      +POST /
      +PUT /:id
      +DELETE /:id
    }

    App --> PlatRoutes : uses
    App ..> SequelizeDB : connects
    PlatRoutes --> PlatController : forwards requests
    PlatController --> Plat : reads/writes
    Plat ..> SequelizeDB : defined on
```

## Files in the MVC module

- `src/server.js`: application entry point, Express setup, route mounting
- `src/config/database.js`: Sequelize/Postgres connection
- `src/models/plat.js`: Sequelize model definition for `Plat`
- `src/controllers/platController.js`: business logic and request handlers
- `src/routes/platRoutes.js`: HTTP route definitions wired to controller actions
- `src/openapi.json`: API documentation spec served at `/docs`

## Diagram summary

- `App` initializes Express, loads middleware, connects to `SequelizeDB`, and mounts `PlatRoutes`
- `PlatRoutes` maps REST endpoints to `PlatController` methods
- `PlatController` performs validation and calls the `Plat` model
- `Plat` interacts with the database through `SequelizeDB`
