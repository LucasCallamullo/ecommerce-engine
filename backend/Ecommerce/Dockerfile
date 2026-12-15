# Stage 1: Build & Publish
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy solution and project files first to cache NuGet restore
COPY ["Ecommerce.slnx", "./"]
COPY ["src/Host/Ecommerce.Host.csproj", "src/Host/"]
COPY ["src/Shared/Ecommerce.Shared.csproj", "src/Shared/"]

COPY ["src/Modules/Auth/Infrastructure/Ecommerce.Auth.Infrastructure.csproj", "src/Modules/Auth/Infrastructure/"]
COPY ["src/Modules/Auth/Application/Ecommerce.Auth.Application.csproj", "src/Modules/Auth/Application/"]
COPY ["src/Modules/Auth/API/Ecommerce.Auth.API.csproj", "src/Modules/Auth/API/"]

COPY ["src/Modules/Users/Domain/Ecommerce.Users.Domain.csproj", "src/Modules/Users/Domain/"]
COPY ["src/Modules/Users/Infrastructure/Ecommerce.Users.Infrastructure.csproj", "src/Modules/Users/Infrastructure/"]
COPY ["src/Modules/Users/Contracts/Ecommerce.Users.Contracts.csproj", "src/Modules/Users/Contracts/"]
COPY ["src/Modules/Users/Application/Ecommerce.Users.Application.csproj", "src/Modules/Users/Application/"]
COPY ["src/Modules/Users/API/Ecommerce.Users.API.csproj", "src/Modules/Users/API/"]

COPY ["src/Modules/Products/Domain/Ecommerce.Products.Domain.csproj", "src/Modules/Products/Domain/"]
COPY ["src/Modules/Products/Infrastructure/Ecommerce.Products.Infrastructure.csproj", "src/Modules/Products/Infrastructure/"]
COPY ["src/Modules/Products/Contracts/Ecommerce.Products.Contracts.csproj", "src/Modules/Products/Contracts/"]
COPY ["src/Modules/Products/Application/Ecommerce.Products.Application.csproj", "src/Modules/Products/Application/"]
COPY ["src/Modules/Products/API/Ecommerce.Products.API.csproj", "src/Modules/Products/API/"]

COPY ["src/Modules/Carts/Domain/Ecommerce.Carts.Domain.csproj", "src/Modules/Carts/Domain/"]
COPY ["src/Modules/Carts/Infrastructure/Ecommerce.Carts.Infrastructure.csproj", "src/Modules/Carts/Infrastructure/"]
COPY ["src/Modules/Carts/Contracts/Ecommerce.Carts.Contracts.csproj", "src/Modules/Carts/Contracts/"]
COPY ["src/Modules/Carts/Application/Ecommerce.Carts.Application.csproj", "src/Modules/Carts/Application/"]
COPY ["src/Modules/Carts/API/Ecommerce.Carts.API.csproj", "src/Modules/Carts/API/"]

COPY ["src/Modules/Orders/Domain/Ecommerce.Orders.Domain.csproj", "src/Modules/Orders/Domain/"]
COPY ["src/Modules/Orders/Infrastructure/Ecommerce.Orders.Infrastructure.csproj", "src/Modules/Orders/Infrastructure/"]
COPY ["src/Modules/Orders/Contracts/Ecommerce.Orders.Contracts.csproj", "src/Modules/Orders/Contracts/"]
COPY ["src/Modules/Orders/Application/Ecommerce.Orders.Application.csproj", "src/Modules/Orders/Application/"]
COPY ["src/Modules/Orders/API/Ecommerce.Orders.API.csproj", "src/Modules/Orders/API/"]

COPY ["src/Modules/Payments/Domain/Ecommerce.Payments.Domain.csproj", "src/Modules/Payments/Domain/"]
COPY ["src/Modules/Payments/Infrastructure/Ecommerce.Payments.Infrastructure.csproj", "src/Modules/Payments/Infrastructure/"]
COPY ["src/Modules/Payments/Contracts/Ecommerce.Payments.Contracts.csproj", "src/Modules/Payments/Contracts/"]
COPY ["src/Modules/Payments/Application/Ecommerce.Payments.Application.csproj", "src/Modules/Payments/Application/"]
COPY ["src/Modules/Payments/API/Ecommerce.Payments.API.csproj", "src/Modules/Payments/API/"]
# Add any remaining module .csproj lines here (Users, Auth, etc.)

RUN dotnet restore "src/Host/Ecommerce.Host.csproj"

# Copy the rest of the backend source and publish
COPY . .
WORKDIR "/src/src/Host"
RUN dotnet publish "Ecommerce.Host.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Stage 2: Runtime
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

# Create directory for SQLite database volume and grant permissions to non-root 'app' user
RUN mkdir -p /app/data && chown -R app:app /app/data

COPY --from=build /app/publish .

USER app
EXPOSE 8080

ENV ASPNETCORE_URLS=http://+:8080
ENV ASPNETCORE_ENVIRONMENT=Production

ENTRYPOINT ["dotnet", "Ecommerce.Host.dll"]