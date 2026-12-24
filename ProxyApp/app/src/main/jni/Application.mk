APP_OPTIM := release
APP_PLATFORM := android-24
APP_ABI := arm64-v8a armeabi-v7a
APP_CFLAGS := -O3 -DPKGNAME=hev/htproxy -DCLSNAME=TProxyService
APP_CPPFLAGS := -O3 -std=c++11
APP_LDFLAGS := -Wl,-z,max-page-size=16384
