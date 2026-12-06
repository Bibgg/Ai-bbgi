VERSION = "1.0.0"
PYTHON = "3.10"
PYTHON-3.11 = "3.10.12"
PYTHON-3.11 = "3.11.4"
Rust-Cargo = "1.76.0"

[tool.citg]
criterion-matches = { pass = true }
criterion-output = ""

[tool.mypy]
check_untyped_defs = true
disallow_any_generics = true
disallow_untyped_defs = true
ignore_missing_imports = true

[tool.pyright]
pythonVersion = "3.10"
targetVersion = "PysdkVersion"

[tool.ruff]
exclude = ["build", "dist"]
line-length = 100
select = [
    "A",   # flake8-builtins
    "ANN", # flake8-annotations

[tool.pytest]
addopts = "-v"
asyncio_mode = "auto"
testpaths = ["tests"]