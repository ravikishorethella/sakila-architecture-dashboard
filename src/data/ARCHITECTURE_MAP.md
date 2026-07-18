# 🗺️ System Architecture Map

```mermaid
graph TD
    subgraph SecurityLayer [Security Layer]
        SecurityFilterConfig
        LoggingFilterConfig
        JwtAuthenticationFilter
        MdcLoggingFilter
    end

    subgraph ControllerLayer [API / Controllers]
        RentalController
        LoginController
        LocationController
        PaymentController
        ActorController
        FilmController
        StaffController
        CustomerController
        StoreController
        ReportController
    end

    subgraph ServiceLayer [Business Logic / Services]
        RentalService
        RentalServiceImpl
        SecurityService
        JpaUserDetailsService
        LocationServiceImpl
        LocationService
        PaymentService
        PaymentServiceImpl
        FilmServiceImpl
        ActorServiceImpl
        ActorService
        FilmService
        StaffService
        StaffServiceImpl
        CustomerServiceImpl
        CustomerService
        ReportService
        ReportServiceImpl
        StoreService
        StoreServiceImpl
    end

    subgraph RepositoryLayer [Data Access / Repositories]
        RentalRepository
        CustomRentalRepository
        CustomRentalRepositoryImpl
        AuthorityRepository
        AddressRepository
        CityRepository
        LanguageRepository
        CountryRepository
        CustomLanguageRepositoryImpl
        CustomCityRepositoryImpl
        CustomAddressRepository
        CustomCityRepository
        CustomLanguageRepository
        CustomCountryRepositoryImpl
        CustomAddressRepositoryImpl
        CustomCountryRepository
        PaymentRepository
        CustomPaymentRepositoryImpl
        CustomPaymentRepository
        FilmCategoryRepository
        FilmActorRepository
        ActorRepository
        FilmRepository
        CategoryRepository
        FilmTextRepository
        CustomFilmTextRepositoryImpl
        CustomFilmCategoryRepository
        CustomFilmCategoryRepositoryImpl
        CustomFilmRepository
        CustomActorRepositoryImpl
        CustomFilmActorRepository
        CustomFilmActorRepositoryImpl
        CustomCategoryRepositoryImpl
        CustomCategoryRepository
        CustomActorRepository
        CustomFilmRepositoryImpl
        CustomFilmTextRepository
        StaffRepository
        CustomStaffRepository
        CustomStaffRepositoryImpl
        CustomerRepository
        CustomCustomerRepository
        CustomCustomerRepositoryImpl
        StoreRepository
        InventoryRepository
        CustomInventoryRepositoryImpl
        CustomStoreRepository
        CustomInventoryRepository
        CustomStoreRepositoryImpl
    end

    %% System Data Flow
    Client([External Client]) -->|HTTP Requests| SecurityLayer
    SecurityLayer -->|Validated Request| ControllerLayer
    ControllerLayer -.->|Method Calls| ServiceLayer
    ServiceLayer -.->|JPA Entities| RepositoryLayer
    RepositoryLayer ==>|SQL Queries| Database[(Sakila MySQL)]
```
