#See https://aka.ms/containerfastmode to understand how Visual Studio uses this Dockerfile to build your images for faster debugging.

FROM mcr.microsoft.com/dotnet/aspnet:7.0 AS base
WORKDIR /app

FROM mcr.microsoft.com/dotnet/sdk:7.0 AS build
WORKDIR /src
COPY ["src/KDScheduler.Migrator/KDScheduler.Migrator.csproj", "src/KDScheduler.Migrator/"]
COPY ["src/KDScheduler.EntityFrameworkCore/KDScheduler.EntityFrameworkCore.csproj", "src/KDScheduler.EntityFrameworkCore/"]
COPY ["src/KDScheduler.Core/KDScheduler.Core.csproj", "src/KDScheduler.Core/"]
COPY ["src/KDScheduler.Core.Shared/KDScheduler.Core.Shared.csproj", "src/KDScheduler.Core.Shared/"]
RUN dotnet restore "src/KDScheduler.Migrator/KDScheduler.Migrator.csproj"
COPY . .
WORKDIR "/src/src/KDScheduler.Migrator"
RUN dotnet build "KDScheduler.Migrator.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "KDScheduler.Migrator.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "KDScheduler.Migrator.dll", "-s"]
