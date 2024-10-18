Install using;

```bash
helm upgrade --install anz abpzerotemplate-mvc
```

Uninstall all charts

```bash
helm uninstall anz
```

## Create Images

```bash
docker build -t abpzerotemplate-mvc -f src\KDScheduler.Web.Mvc\Dockerfile .
docker build -t abpzerotemplate-migrator -f src\KDScheduler.Migrator\Dockerfile .
```
