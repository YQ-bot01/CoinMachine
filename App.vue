<script>
	export default {
		onLaunch: function() {
			plus.screen.lockOrientation('landscape-primary'); // 锁定横屏
			plus.navigator.setFullscreen(true); // 隐藏状态栏
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	/*每个页面公共css */
</style>
