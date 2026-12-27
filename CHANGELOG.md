# bnana-phone-app-template

## 0.1.0

### Minor Changes

- [#3](https://github.com/fynnhaupt/bnana-phone-app-template/pull/3) [`0f48a09`](https://github.com/fynnhaupt/bnana-phone-app-template/commit/0f48a097f74bcd6700553c0cebc87c6a8ada9090) Thanks [@fynnhaupt](https://github.com/fynnhaupt)! - The app registers itself with `bnana-phone-data`, and takes React and the kit from the phone when it is loaded. The example has a second screen, "New post", which other apps can share a photo with.

- [#6](https://github.com/fynnhaupt/bnana-phone-app-template/pull/6) [`a50205c`](https://github.com/fynnhaupt/bnana-phone-app-template/commit/a50205cbcd0840b51af057a98d3011956f17b13a) Thanks [@fynnhaupt](https://github.com/fynnhaupt)! - The list of posts shows a new post at once: the server tells the clients, the client script tells the app with `sendToApp` of `bnana-phone-core`, and the screen gets it with `useResourceNews`.
