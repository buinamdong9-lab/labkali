window.LabData = window.LabData || {};
window.LabData.COMMANDS = window.LabData.COMMANDS || {};

Object.assign(window.LabData.COMMANDS, {
  "ip a": `1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
       valid_lft forever preferred_lft forever
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000
    link/ether 08:00:27:85:12:34 brd ff:ff:ff:ff:ff:ff
    inet 192.168.100.10/24 brd 192.168.100.255 scope global eth0
       valid_lft forever preferred_lft forever`,

  "ping -c 4 192.168.100.20": `PING 192.168.100.20 (192.168.100.20) 56(84) bytes of data.
64 bytes from 192.168.100.20: icmp_seq=1 ttl=64 time=0.412 ms
64 bytes from 192.168.100.20: icmp_seq=2 ttl=64 time=0.385 ms
64 bytes from 192.168.100.20: icmp_seq=3 ttl=64 time=0.392 ms
64 bytes from 192.168.100.20: icmp_seq=4 ttl=64 time=0.401 ms

--- 192.168.100.20 ping statistics ---
4 packets transmitted, 4 received, 0% packet loss, time 3054ms
rtt min/avg/max/mdev = 0.385/0.397/0.412/0.010 ms`,

  "nmap -sV -O -p445 192.168.100.20": `Starting Nmap 7.99 ( https://nmap.org )
Nmap scan report for 192.168.100.20
Host is up (0.00045s latency).

PORT    STATE SERVICE     VERSION
445/tcp open  netbios-ssn Samba smbd 3.x - 4.x (workgroup: WORKGROUP)
Device type: general purpose
Running: Linux 4.X|5.X
OS CPE: cpe:/o:linux:linux_kernel:4 cpe:/o:linux:linux_kernel:5
OS details: Linux 4.15 - 5.19 (Ubuntu Server)
Network Distance: 1 hop

OS and Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .
Nmap done: 1 IP address (1 host up) scanned in 4.12 seconds`,

  "nmap -p445 --script smb-protocols 192.168.100.20": `Starting Nmap 7.99 ( https://nmap.org )
Nmap scan report for 192.168.100.20
Host is up (0.00045s latency).

PORT    STATE SERVICE
445/tcp open  microsoft-ds
| smb-protocols: 
|   dialects: 
|     NT LM 0.12 (SMBv1) [dangerous, but default]
|     2.02
|_    2.10

Nmap done: 1 IP address (1 host up) scanned in 0.52 seconds`,

  "nmap -p445 --script smb-vuln-ms17-010,smb-vuln-ms08-067 --packet-trace 192.168.100.20": `Starting Nmap 7.99 ( https://nmap.org )
SENT (0.0120s) TCP 192.168.100.10:49210 > 192.168.100.20:445 S ttl=55 id=14291 iplen=44  seq=3819201948 win=1024 <mss 1460>
RCVD (0.0125s) TCP 192.168.100.20:445 > 192.168.100.10:49210 SA ttl=64 id=0 iplen=44  seq=1928471029 win=64240 <mss 1460>
SENT (0.0128s) TCP 192.168.100.10:49210 > 192.168.100.20:445 [SMB Negotiate Protocol Request (SMBv1)]
RCVD (0.0135s) TCP 192.168.100.20:445 > 192.168.100.10:49210 [SMB Negotiate Protocol Response (NT LM 0.12)]
Nmap scan report for 192.168.100.20
Host is up (0.00050s latency).

PORT    STATE SERVICE
445/tcp open  microsoft-ds
| smb-vuln-ms17-010: 
|   VULNERABLE:
|   Remote Code Execution vulnerability in Microsoft SMBv1 servers (ms17-010)
|     State: VULNERABLE
|     IDs:  CVE:CVE-2017-0143
|_    Risk factor: HIGH (SMBv1 protocol dialect enabled)

Nmap done: 1 IP address (1 host up) scanned in 0.78 seconds`,

  "sudo nano /etc/samba/smb.conf": `[+] Mở tệp /etc/samba/smb.conf...
====================== /etc/samba/smb.conf ======================
[global]
   workgroup = WORKGROUP
   server string = %h server (Samba, Ubuntu)
   dns proxy = no
   log file = /var/log/samba/log.%m
   max log size = 1000
   panic action = /usr/share/samba/panic-action %d
   server role = standalone server
   passdb backend = tdbsam
   obey pam restrictions = yes
   unix password sync = yes
   min protocol = SMB2  <--- [ĐÃ THÊM CẤU HÌNH VÔ HIỆU HÓA SMBv1]
=================================================================
[+] Đã lưu cấu hình (Ctrl + O) và thoát (Ctrl + X).`,

  "sudo systemctl restart smbd": `[+] Restarting smbd.service...
[+] Dịch vụ Samba (smbd) đã khởi động lại thành công với chuẩn min protocol = SMB2.`,

  "nmap -sV -p21 --script=banner 192.168.100.20": `Starting Nmap 7.99 ( https://nmap.org )
Nmap scan report for 192.168.100.20
Host is up (0.00042s latency).

PORT   STATE SERVICE VERSION
21/tcp open  ftp     vsftpd 2.3.4
|_banner: 220 (vsFTPd 2.3.4)

Nmap done: 1 IP address (1 host up) scanned in 0.28 seconds`,

  "nmap -p21 --script ftp-vsftpd-backdoor 192.168.100.20": `Starting Nmap 7.99 ( https://nmap.org )
Nmap scan report for 192.168.100.20
Host is up (0.00040s latency).

PORT   STATE SERVICE
21/tcp open  ftp
| ftp-vsftpd-backdoor: 
|   VULNERABLE:
|   vsFTPd version 2.3.4 backdoor
|     State: VULNERABLE (Exploitable)
|     IDs:  CVE:CVE-2011-2523
|     Description: vsFTPd 2.3.4 contains a backdoor triggered by ':)' opening root shell on port 6200/tcp.

Nmap done: 1 IP address (1 host up) scanned in 1.15 seconds`,

  "nmap -p6200 192.168.100.20": `Starting Nmap 7.99 ( https://nmap.org )
Nmap scan report for 192.168.100.20
Host is up (0.00038s latency).

PORT     STATE SERVICE
6200/tcp open  lm-x

Nmap done: 1 IP address (1 host up) scanned in 0.12 seconds`,

  "sudo systemctl stop vsftpd": `[+] Stopping vsftpd.service...
[+] Dịch vụ vsftpd đã dừng tiến trình đang chạy trên RAM.`,

  "sudo systemctl disable vsftpd": `Synchronizing state of vsftpd.service with SysV service script with /usr/lib/systemd/systemd-sysv-install.
Executing: /usr/lib/systemd/systemd-sysv-install disable vsftpd
Removed "/etc/systemd/system/multi-user.target.wants/vsftpd.service".
[+] Đã vô hiệu hóa khả năng tự khởi động cùng hệ thống của vsftpd.`,

  "nmap -p21,6200 192.168.100.20": `Starting Nmap 7.99 ( https://nmap.org )
Nmap scan report for 192.168.100.20
Host is up (0.00041s latency).

PORT     STATE    SERVICE
21/tcp   closed   ftp
6200/tcp closed   lm-x

Nmap done: 1 IP address (1 host up) scanned in 0.09 seconds`,

  "nmap -sV -p 111,2049 --reason 192.168.202.141": `Starting Nmap 7.99 ( https://nmap.org )
Nmap scan report for 192.168.202.141
Host is up, received arp-response (0.00047s latency).

PORT     STATE SERVICE REASON         VERSION
111/tcp  open  rpcbind syn-ack ttl 64 2 (RPC #100000)
2049/tcp open  nfs     syn-ack ttl 64 2-4 (RPC #100003)
MAC Address: 00:0C:29:FB:BB:6D (VMware)

Service detection performed.
Nmap done: 1 IP address (1 host up) scanned in 6.90 seconds`,

  "nmap -p 111,2049 --script nfs-showmount,nfs-ls 192.168.202.141": `Starting Nmap 7.99 ( https://nmap.org )
Nmap scan report for 192.168.202.141
Host is up (0.00032s latency).

PORT     STATE SERVICE
111/tcp  open  rpcbind
| nfs-ls: Volume /
|   access: Read Lookup Modify Extend Delete NoExecute
|   PERMISSION  UID  GID  SIZE  TIME                 FILENAME
|   drwxr-xr-x  0    0    4096  2012-05-14T03:35:33  bin
|   drwxr-xr-x  0    0    4096  2010-04-16T06:16:02  home
|   drwxr-xr-x  0    0    4096  2010-03-16T22:57:40  initrd
|   drwxr-xr-x  0    0    4096  2012-05-14T03:35:22  lib
|   drwxr-xr-x  0    0    4096  2012-05-14T01:54:53  sbin
|   drwxr-xr-x  0    0    4096  2010-04-28T04:06:37  usr
| nfs-showmount:
|_  / *
2049/tcp open  nfs
MAC Address: 00:0C:29:FB:BB:6D (VMware)

Nmap done: 1 IP address (1 host up) scanned in 0.72 seconds`,

  "showmount -e 192.168.202.141": `Export list for 192.168.202.141:
/ *`,

  "sudo iptables -A INPUT -p tcp --dport 111 -j REJECT && sudo iptables -A INPUT -p tcp --dport 2049 -j REJECT": `[+] Đã áp dụng luật tường lửa iptables chặn cổng 111/tcp (rpcbind) và 2049/tcp (nfs) trên 192.168.202.141.`,

  "nmap -p 111,2049 --script nfs-showmount 192.168.202.141": `Starting Nmap 7.99 ( https://nmap.org )
Nmap scan report for 192.168.202.141
Host is up (0.00035s latency).

PORT     STATE  SERVICE
111/tcp  closed rpcbind
2049/tcp closed nfs

[✓] Kiểm chứng thành công: Cổng 111 & 2049 đã đóng — không còn lộ NFS Export (/ *).`,

  "nmap -sV -p 22 192.168.56.104": `Starting Nmap 7.99 ( https://nmap.org )
Nmap scan report for 192.168.56.104
Host is up (0.00041s latency).

PORT   STATE SERVICE VERSION
22/tcp open  ssh     OpenSSH 4.7p1 Debian 8ubuntu1 (protocol 2.0)
Service Info: OS: Linux; CPE: cpe:/o:linux:linux_kernel

Nmap done: 1 IP address (1 host up) scanned in 0.68 seconds`,

  "tail -n 5 /etc/proxychains4.conf": `# ProxyList format: type host port [user pass]
dynamic_chain
proxy_dns
[ProxyList]
socks5 127.0.0.1 1080`,

  "ssh -N -D 1080 -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedKeyTypes=+ssh-rsa -o MACs=+hmac-sha1,hmac-md5 msfadmin@192.168.56.104 &": `[1] 4821
[+] Đã mở đường hầm SSH Dynamic Tunnel (SOCKS5 Proxy) lắng nghe tại 127.0.0.1:1080 -> 192.168.56.104.`,

  "ss -tlnp | grep 1080": `LISTEN 0      128        127.0.0.1:1080       0.0.0.0:*    users:(("ssh",pid=4821,fd=4))
LISTEN 0      128            [::1]:1080          [::]:*    users:(("ssh",pid=4821,fd=5))`,

  "proxychains4 nmap -sT -Pn -p 21,22,80,3306 -sV 192.168.56.104": `[proxychains] config file found: /etc/proxychains4.conf
[proxychains] Strict chain  ...  127.0.0.1:1080  ...  192.168.56.104:3306  ...  OK
Starting Nmap 7.99 ( https://nmap.org )
Nmap scan report for 192.168.56.104
Host is up (0.0021s latency).

PORT     STATE SERVICE VERSION
21/tcp   open  ftp     vsftpd 2.3.4
22/tcp   open  ssh     OpenSSH 4.7p1 Debian 8ubuntu1 (protocol 2.0)
80/tcp   open  http    Apache httpd 2.2.8 ((Ubuntu) DAV/2)
3306/tcp open  mysql   MySQL 5.0.51a-3ubuntu5

Nmap done: 1 IP address (1 host up) scanned in 3.45 seconds`,

  "proxychains4 nmap -sT -Pn -p 3306 --script mysql-info,mysql-variables 192.168.56.104": `[proxychains] Strict chain  ...  127.0.0.1:1080  ...  192.168.56.104:3306  ...  OK
Starting Nmap 7.99 ( https://nmap.org )
Nmap scan report for 192.168.56.104
PORT     STATE SERVICE
3306/tcp open  mysql
| mysql-info:
|   Protocol: 10
|   Version: 5.0.51a-3ubuntu5
|   Capabilities: LongColumnFlag, ConnectWithDatabase, Support41Auth
|   Status: Autocommit
| mysql-variables:
|   basedir: /usr/
|   datadir: /var/lib/mysql/
|   version: 5.0.51a-3ubuntu5
|_  Khuyến nghị: Bind MySQL về 127.0.0.1, đặt mật khẩu mạnh cho root và tắt SSH forwarding không cần thiết.`,

  "ping -c 3 192.168.56.104": `PING 192.168.56.104 (192.168.56.104) 56(84) bytes of data.
64 bytes from 192.168.56.104: icmp_seq=1 ttl=64 time=0.398 ms
64 bytes from 192.168.56.104: icmp_seq=2 ttl=64 time=0.371 ms
64 bytes from 192.168.56.104: icmp_seq=3 ttl=64 time=0.384 ms

--- 192.168.56.104 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2042ms
rtt min/avg/max/mdev = 0.371/0.384/0.398/0.011 ms`,

  "nmap -p 22 --script ssh-brute --script-args userdb=/home/kali/my_users.txt,passdb=/home/kali/my_pass.txt 192.168.56.104": `Starting Nmap 7.99 ( https://nmap.org )
Nmap scan report for 192.168.56.104
Host is up (0.00043s latency).

PORT   STATE SERVICE
22/tcp open  ssh
| ssh-brute: 
|   Accounts: 
|     msfadmin:msfadmin - Valid credentials
|_  Statistics: Performed 12 guesses in 4 seconds, average tps: 3.0

[+] Phát hiện thông tin đăng nhập hợp lệ: msfadmin:msfadmin (OpenSSH 4.7p1)
Nmap done: 1 IP address (1 host up) scanned in 4.18 seconds`,

  "ssh -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedKeyTypes=+ssh-rsa -o MACs=+hmac-sha1,hmac-md5 msfadmin@192.168.56.104": `msfadmin@192.168.56.104's password: ********
Linux metasploitable 2.6.24-16-server #1 SMP Thu Apr 10 13:58:00 UTC 2008 i686

The programs included with the Ubuntu system are free software;
the exact distribution terms for each program are described in the
individual files in /usr/share/doc/*/copyright.

Last login: Mon Dec 28 10:18:12 2026 from 192.168.56.101
[+] Đã mở phiên SSH tương tác tới 192.168.56.104 (msfadmin@metasploitable:~$)`
});
