namespace Ecommerce.Host.Database;

using System.Reflection;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

using Ecommerce.Shared.Database;
using Ecommerce.Shared.DependencyInjection;

/// <summary>
/// Design-time factory for <see cref="AppDbContext"/>.
/// Used exclusively by the EF Core CLI tool (e.g., 'dotnet ef migrations')
/// to instantiate the database context when running migration commands outside the application runtime.
/// </summary>
public class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
{
    public AppDbContext CreateDbContext(string[] args)
    {
        // double check .env on migrations
        DotNetEnv.Env.TraversePath().Load();

        var configuration = new ConfigurationBuilder()
            .SetBasePath(Directory.GetCurrentDirectory())
            .AddJsonFile("appsettings.json", optional: true)
            .AddJsonFile("appsettings.Development.json", optional: true)
            .AddEnvironmentVariables()
            .Build();

        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? "Data Source=ecommerce_local.db";

        var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>()
            .ConfigureDatabaseProvider(connectionString);

        // Explicit list of feature module infrastructure assemblies containing Fluent API configurations.
        // THESE MUST BE THE SAME ASSEMBLIES AS IN Program.cs
        var moduleAssemblies = new List<Assembly>
        {
            typeof(Users.Infrastructure.AssemblyReference).Assembly,
            typeof(Auth.Infrastructure.AssemblyReference).Assembly,
            typeof(Products.Infrastructure.AssemblyReference).Assembly,
            typeof(Carts.Infrastructure.AssemblyReference).Assembly,
            typeof(Orders.Infrastructure.AssemblyReference).Assembly,
            typeof(Payments.Infrastructure.AssemblyReference).Assembly,
        };

        return new AppDbContext(optionsBuilder.Options, moduleAssemblies);
    }
}