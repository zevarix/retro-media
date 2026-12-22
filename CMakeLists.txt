cmake_minimum_required(VERSION 3.16)
project(retro_media VERSION 0.3.0 LANGUAGES NONE)

add_library(retro_media_assets INTERFACE)
add_library(retro_media::assets ALIAS retro_media_assets)

set(RETRO_MEDIA_ASSETS_DIR "${CMAKE_CURRENT_SOURCE_DIR}/assets" CACHE PATH "Path to Orbit SVG asset directories")
set(RETRO_MEDIA_MANIFEST "${CMAKE_CURRENT_SOURCE_DIR}/manifest.json" CACHE FILEPATH "Path to Orbit manifest.json")
set(RETRO_MEDIA_QT_RESOURCE "${CMAKE_CURRENT_SOURCE_DIR}/qt/retro_media.qrc" CACHE FILEPATH "Path to Orbit Qt resource file")

target_compile_definitions(retro_media_assets INTERFACE
    RETRO_MEDIA_VERSION="${PROJECT_VERSION}"
    RETRO_MEDIA_ASSETS_DIR="${RETRO_MEDIA_ASSETS_DIR}"
    RETRO_MEDIA_MANIFEST="${RETRO_MEDIA_MANIFEST}"
)

set_target_properties(retro_media_assets PROPERTIES
    RETRO_MEDIA_ASSETS_DIR "${RETRO_MEDIA_ASSETS_DIR}"
    RETRO_MEDIA_MANIFEST "${RETRO_MEDIA_MANIFEST}"
    RETRO_MEDIA_QT_RESOURCE "${RETRO_MEDIA_QT_RESOURCE}"
)
