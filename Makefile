.PHONY: help deploy r2-upload r2-dry-run rclone-list rclone-dry-run rclone-upload rclone-check

help:
	@echo "make deploy          Workers にビルドして公開"
	@echo "make rclone-list     R2 の media/ を一覧表示"
	@echo "make rclone-dry-run  画像の転送予定を確認"
	@echo "make rclone-upload   画像を R2 に差分コピー"
	@echo "make rclone-check    ローカル画像を R2 と照合"

r2-upload: rclone-upload
r2-dry-run: rclone-dry-run

rclone-list rclone-dry-run rclone-upload rclone-check:
	@node scripts/upload-r2.mjs $@

deploy:
	pnpm build
	node scripts/deploy-worker.mjs
