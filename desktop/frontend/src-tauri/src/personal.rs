pub const ENABLED: bool = cfg!(target_os = "macos") && option_env!("LPM_ZH_PERSONAL").is_some();

pub fn prepare() {
    if !ENABLED {
        return;
    }
    let home = dirs::home_dir().expect("lpm 中文版需要用户主目录");
    let data = home.join(".lpm-zh");
    if data.is_symlink() {
        panic!("为避免写入其他版本的数据，~/.lpm-zh 不能是符号链接");
    }
    std::env::set_var("LPM_DIR", data);
    std::env::remove_var("LPM_SOCKET_PATH");
}
