# 吉他和弦模拟组件

一个前端组件，用于在任意前端项目中引入并自动播放配置好的吉他和弦音频。

## 功能特点

1. 在指定的div标签中生成一个可点击的播放按钮
2. 根据配置参数模拟吉他弦的声音
3. 声音播放方式为先播放分解和弦，最后播放完整和弦
4. 分解和弦之间的时间间隔为0.2秒
5. 所有声音持续时间加起来不超过5秒
6. 音色模拟为木吉他并去除电子噪声
7. 生成的组件无须用户点击即可自动播放
8. 播放完成后，用户可以点击再次播放

## 技术栈

- TypeScript
- npm
- Tone.js
- webpack

## 安装

```bash
# 克隆项目
git clone <项目地址>

# 安装依赖
npm install

# 构建项目
npm run build
```

## 使用方法

1. 将构建后的`dist/chordSound.js`文件引入到你的HTML页面中
2. 在页面中添加一个div容器用于放置组件
3. 初始化并创建组件

### 示例代码

```html
<!--组件标签-->
<div id="guitar_sound"></div>

<!--组件打包后的js -->
<script src="js/chordSound.js"></script>
<script>
  // 初始化组件
  var guitar_sound = new chordSound.GuitarSound('#guitar_sound')
  // 创建组件
  guitar_sound.chord({
      fingers: [
      [2, 2],
      [3, 3],
      [4, 3],
      [6, 'x'],
    ]
  })
  .create()
</script>
```

## 参数说明

组件参数包含一个`fingers`二维数组：
- 二维数组的每一项包含长度为2的一维数组
- 一维数组的第一个值代表吉他的第几跟琴弦
- 一维数组的第二个值代表吉他的第几品，当这个值为'x'时，则代表不发声

```javascript
{
   fingers: [
      [2, 2],  // 2弦2品
      [3, 3],  // 3弦3品
      [4, 3],  // 4弦3品
      [6, 'x'], // 6弦不发声
    ]
}
```

## 开发说明

- 开发环境：`npm run dev`
- 构建项目：`npm run build`
- 源代码位于`src`目录下

## 注意事项

- 由于浏览器的安全限制，自动播放功能可能需要用户与页面进行交互后才能正常工作
- 不同浏览器对Web Audio API的支持程度可能有所不同