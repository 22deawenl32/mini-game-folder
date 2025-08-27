# SharedArrayBuffer跨域隔离配置说明

## 问题描述
浏览器控制台出现警告：`[Deprecation] SharedArrayBuffer will require cross-origin isolation as of M92, around July 2021`

## 影响
使用SharedArrayBuffer的功能在现代浏览器（如Chrome 92+）中可能因跨域隔离配置缺失而失效。

## 解决方案
需要在服务器端配置以下跨域响应头：

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

### 本地开发服务器配置
如果您使用的是Node.js Express服务器，可以添加以下中间件：

```javascript
app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  next();
});
```

### Nginx配置
如果您使用Nginx服务器，可以在配置文件中添加：

```nginx
add_header Cross-Origin-Opener-Policy same-origin;
add_header Cross-Origin-Embedder-Policy require-corp;
```

### 注意事项
1. 配置后，所有嵌入的资源（如iframe、图片等）也需要符合跨域隔离要求。
2. 如果您的应用依赖于第三方资源，确保它们也配置了适当的跨域头。
3. 本地开发环境中，您可能需要禁用浏览器的安全策略以进行测试，但生产环境必须配置跨域隔离头。