cmake_minimum_required(VERSION 3.10)

set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_EXTENSIONS OFF)

project(fullstack-api C CXX)

add_library(${PROJECT_NAME} STATIC src/lib.cpp)

install(TARGETS ${PROJECT_NAME} DESTINATION .)