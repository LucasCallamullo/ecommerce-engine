#!/usr/bin/env bash

# Exit immediately if a command fails
set -e

# Root Name space
SOLUTION_NAME="Ecommerce"
MODULE_NAME="${1:-}"

# Read the module name from the first CLI argument (e.g., ./create_module.sh Order) or use 'Order' by default
if [ -z "$MODULE_NAME" ]; then
    echo "Error: You must provide a valid module name."
    echo "Usage: ./create_module.sh <ModuleName> (e.g., ./create_module.sh Orders)"
    exit 1
fi 

echo "=================================================="
echo "Creating dynamic module: ${MODULE_NAME}"
echo "=================================================="

MODULE_PATH="src/Modules/${MODULE_NAME}"
TEST_PATH="tests/${MODULE_NAME}"

# 1. Create .NET Class Library projects (including Contracts)
echo "1. Creating .csproj projects..."
dotnet new classlib -o "${MODULE_PATH}/Domain" -n "${SOLUTION_NAME}.${MODULE_NAME}.Domain"
dotnet new classlib -o "${MODULE_PATH}/Contracts" -n "${SOLUTION_NAME}.${MODULE_NAME}.Contracts"
dotnet new classlib -o "${MODULE_PATH}/Application" -n "${SOLUTION_NAME}.${MODULE_NAME}.Application"
dotnet new classlib -o "${MODULE_PATH}/Infrastructure" -n "${SOLUTION_NAME}.${MODULE_NAME}.Infrastructure"
dotnet new classlib -o "${MODULE_PATH}/API" -n "${SOLUTION_NAME}.${MODULE_NAME}.API"

# Register projects in the solution (.sln / .slnx)
# Register projects in the solution (.sln / .slnx) cleanly under one module folder
dotnet sln add --solution-folder "src/Modules/${MODULE_NAME}" "${MODULE_PATH}/Domain/${SOLUTION_NAME}.${MODULE_NAME}.Domain.csproj"
dotnet sln add --solution-folder "src/Modules/${MODULE_NAME}" "${MODULE_PATH}/Contracts/${SOLUTION_NAME}.${MODULE_NAME}.Contracts.csproj"
dotnet sln add --solution-folder "src/Modules/${MODULE_NAME}" "${MODULE_PATH}/Application/${SOLUTION_NAME}.${MODULE_NAME}.Application.csproj"
dotnet sln add --solution-folder "src/Modules/${MODULE_NAME}" "${MODULE_PATH}/Infrastructure/${SOLUTION_NAME}.${MODULE_NAME}.Infrastructure.csproj"
dotnet sln add --solution-folder "src/Modules/${MODULE_NAME}" "${MODULE_PATH}/API/${SOLUTION_NAME}.${MODULE_NAME}.API.csproj"

# Clean Contracts .csproj to keep it pure (no external dependencies)
cat <<EOF > "${MODULE_PATH}/Contracts/${SOLUTION_NAME}.${MODULE_NAME}.Contracts.csproj"
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
</Project>
EOF

# Enable ASP.NET Core SDK (Controllers / Routing) in the API Class Library
cat <<EOF > "${MODULE_PATH}/API/${SOLUTION_NAME}.${MODULE_NAME}.API.csproj"
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

  <ItemGroup>
    <FrameworkReference Include="Microsoft.AspNetCore.App" />
  </ItemGroup>

  <ItemGroup>
    <ProjectReference Include="..\Application\\${SOLUTION_NAME}.${MODULE_NAME}.Application.csproj" />
  </ItemGroup>
</Project>
EOF

# Remove auto-generated Class1.cs files
rm -f "${MODULE_PATH}/Domain/Class1.cs"
rm -f "${MODULE_PATH}/Contracts/Class1.cs"
rm -f "${MODULE_PATH}/Application/Class1.cs"
rm -f "${MODULE_PATH}/Infrastructure/Class1.cs"
rm -f "${MODULE_PATH}/API/Class1.cs"

# 2. Create Tests project (xUnit)
echo "2. Creating Tests project..."
dotnet new xunit -o "${TEST_PATH}" -n "${SOLUTION_NAME}.${MODULE_NAME}.Tests"
dotnet sln add --solution-folder "tests" "${TEST_PATH}/${SOLUTION_NAME}.${MODULE_NAME}.Tests.csproj"
# dotnet sln add "${TEST_PATH}/${SOLUTION_NAME}.${MODULE_NAME}.Tests.csproj"
rm -f "${TEST_PATH}/UnitTest1.cs"

# 3. Link project references
echo "3. Linking project references..."

# Application -> Domain, Contracts & Shared
dotnet add "${MODULE_PATH}/Application/${SOLUTION_NAME}.${MODULE_NAME}.Application.csproj" reference "${MODULE_PATH}/Domain/${SOLUTION_NAME}.${MODULE_NAME}.Domain.csproj"
dotnet add "${MODULE_PATH}/Application/${SOLUTION_NAME}.${MODULE_NAME}.Application.csproj" reference "${MODULE_PATH}/Contracts/${SOLUTION_NAME}.${MODULE_NAME}.Contracts.csproj"
dotnet add "${MODULE_PATH}/Application/${SOLUTION_NAME}.${MODULE_NAME}.Application.csproj" reference "src/Shared/${SOLUTION_NAME}.Shared.csproj"

# Infrastructure -> Domain & Shared
dotnet add "${MODULE_PATH}/Infrastructure/${SOLUTION_NAME}.${MODULE_NAME}.Infrastructure.csproj" reference "${MODULE_PATH}/Domain/${SOLUTION_NAME}.${MODULE_NAME}.Domain.csproj"
dotnet add "${MODULE_PATH}/Infrastructure/${SOLUTION_NAME}.${MODULE_NAME}.Infrastructure.csproj" reference "src/Shared/${SOLUTION_NAME}.Shared.csproj"

# Install NuGet packages in Application (FluentValidation & Mapster)
echo "Installing NuGet packages (FluentValidation & Mapster) in Application..."
dotnet add "${MODULE_PATH}/Application/${SOLUTION_NAME}.${MODULE_NAME}.Application.csproj" package FluentValidation.DependencyInjectionExtensions
dotnet add "${MODULE_PATH}/Application/${SOLUTION_NAME}.${MODULE_NAME}.Application.csproj" package Mapster

# Register module into Host (if src/Host exists)
if [ -f "src/Host/${SOLUTION_NAME}.Host.csproj" ]; then
    echo "Registering module into Host..."
    dotnet add "src/Host/${SOLUTION_NAME}.Host.csproj" reference "${MODULE_PATH}/API/${SOLUTION_NAME}.${MODULE_NAME}.API.csproj"
    dotnet add "src/Host/${SOLUTION_NAME}.Host.csproj" reference "${MODULE_PATH}/Application/${SOLUTION_NAME}.${MODULE_NAME}.Application.csproj"
    dotnet add "src/Host/${SOLUTION_NAME}.Host.csproj" reference "${MODULE_PATH}/Infrastructure/${SOLUTION_NAME}.${MODULE_NAME}.Infrastructure.csproj"
fi

# Tests -> Application
dotnet add "${TEST_PATH}/${SOLUTION_NAME}.${MODULE_NAME}.Tests.csproj" reference "${MODULE_PATH}/Application/${SOLUTION_NAME}.${MODULE_NAME}.Application.csproj"

# 4. Generate internal directories and boilerplate classes
echo "4. Generating internal directories and boilerplate classes..."

# Domain
mkdir -p "${MODULE_PATH}/Domain/Entities"
mkdir -p "${MODULE_PATH}/Domain/Enums"

# Contracts
mkdir -p "${MODULE_PATH}/Contracts/DTOs"

# Application
mkdir -p "${MODULE_PATH}/Application/Services"
mkdir -p "${MODULE_PATH}/Application/DTOs/Request"
mkdir -p "${MODULE_PATH}/Application/DTOs/Response"

cat <<EOF > "${MODULE_PATH}/Application/DependencyInjection.cs"
using Microsoft.Extensions.DependencyInjection;

namespace ${SOLUTION_NAME}.${MODULE_NAME}.Application;

public static class DependencyInjection
{
    public static IServiceCollection Add${MODULE_NAME}Module(this IServiceCollection services)
    {
        // Register application services, validators, and contracts
        return services;
    }
}
EOF

# Infrastructure
mkdir -p "${MODULE_PATH}/Infrastructure/Persistence/Configurations"

cat <<EOF > "${MODULE_PATH}/Infrastructure/AssemblyReference.cs"
namespace ${SOLUTION_NAME}.${MODULE_NAME}.Infrastructure;

/// <summary>
/// Marker class used for reflection and EF Core configuration scanning during startup.
/// </summary>
public static class AssemblyReference
{
}
EOF

# API
mkdir -p "${MODULE_PATH}/API/Controllers"

cat <<EOF > "${MODULE_PATH}/API/AssemblyReference.cs"
namespace ${SOLUTION_NAME}.${MODULE_NAME}.API;

/// <summary>
/// Marker class used for reflection and API Controller discovery during application startup.
/// </summary>
public static class AssemblyReference
{
}
EOF

echo "=================================================="
echo "Module '${MODULE_NAME}' generated and configured successfully!"
echo "=================================================="