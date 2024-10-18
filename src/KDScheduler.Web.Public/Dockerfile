#See https://aka.ms/containerfastmode to understand how Visual Studio uses this Dockerfile to build your images for faster debugging.

FROM mcr.microsoft.com/dotnet/aspnet:7.0 AS base
WORKDIR /app
EXPOSE 80
EXPOSE 443

FROM mcr.microsoft.com/dotnet/sdk:7.0 AS build
WORKDIR /src
COPY ["src/KDScheduler.Web.Public/KDScheduler.Web.Public.csproj", "src/KDScheduler.Web.Public/"]
COPY ["src/KDScheduler.Web.Core/KDScheduler.Web.Core.csproj", "src/KDScheduler.Web.Core/"]
COPY ["src/KDScheduler.Application/KDScheduler.Application.csproj", "src/KDScheduler.Application/"]
COPY ["src/KDScheduler.Application.Shared/KDScheduler.Application.Shared.csproj", "src/KDScheduler.Application.Shared/"]
COPY ["src/KDScheduler.Core.Shared/KDScheduler.Core.Shared.csproj", "src/KDScheduler.Core.Shared/"]
COPY ["src/KDScheduler.Core/KDScheduler.Core.csproj", "src/KDScheduler.Core/"]
COPY ["src/KDScheduler.EntityFrameworkCore/KDScheduler.EntityFrameworkCore.csproj", "src/KDScheduler.EntityFrameworkCore/"]
COPY ["src/KDScheduler.GraphQL/KDScheduler.GraphQL.csproj", "src/KDScheduler.GraphQL/"]
RUN dotnet restore "src/KDScheduler.Web.Public/KDScheduler.Web.Public.csproj"
COPY . .
WORKDIR "/src/src/KDScheduler.Web.Public"
RUN dotnet build "KDScheduler.Web.Public.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "KDScheduler.Web.Public.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "KDScheduler.Web.Public.dll"]
