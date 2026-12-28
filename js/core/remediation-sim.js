window.RemediationSim = (function () {
  let smbFixed = false;
  let ftpStopped = false;
  let ftpDisabled = false;
  let nfsIsolated = false;

  function resetState() {
    smbFixed = false;
    ftpStopped = false;
    ftpDisabled = false;
    nfsIsolated = false;
  }

  function handleRemediationCmd(cmd, lower) {
    // 1. IP a & Ping commands for 192.168.100.0/24 network
    if (lower === "ip a" || lower === "ip addr" || lower.startsWith("ip a ")) {
      return { output: window.LabData.COMMANDS["ip a"], ok: true };
    }
    if (lower.startsWith("ping ") && cmd.includes("192.168.100.20")) {
      return { output: window.LabData.COMMANDS["ping -c 4 192.168.100.20"], ok: true };
    }

    // 2. SMB Hardening scenario
    if (lower.includes("nano") && lower.includes("smb.conf")) {
      return { output: window.LabData.COMMANDS["sudo nano /etc/samba/smb.conf"], ok: true };
    }
    if (lower.includes("systemctl restart smbd") || lower.includes("service smbd restart")) {
      smbFixed = true;
      return { output: window.LabData.COMMANDS["sudo systemctl restart smbd"], ok: true };
    }
    if (lower.includes("smb-protocols") && (cmd.includes("192.168.100.20") || cmd.includes("192.168.202.136"))) {
      if (smbFixed) {
        return {
          output: `Starting Nmap 7.99 ( https://nmap.org )
Nmap scan report for 192.168.100.20
Host is up (0.00045s latency).

PORT    STATE SERVICE
445/tcp open  microsoft-ds
| smb-protocols: 
|   dialects: 
|     2.02
|     2.10
|_    3.00

[✓] Kiểm chứng thành công: Dòng cảnh báo 'NT LM 0.12 (SMBv1)' đã biến mất hoàn toàn.`,
          ok: true
        };
      }
      return { output: window.LabData.COMMANDS["nmap -p445 --script smb-protocols 192.168.100.20"], ok: true };
    }
    if (lower.includes("smb-vuln-ms17-010") && lower.includes("packet-trace")) {
      return { output: window.LabData.COMMANDS["nmap -p445 --script smb-vuln-ms17-010,smb-vuln-ms08-067 --packet-trace 192.168.100.20"], ok: true };
    }
    if (lower.includes("-sv") && lower.includes("-o") && cmd.includes("192.168.100.20")) {
      return { output: window.LabData.COMMANDS["nmap -sV -O -p445 192.168.100.20"], ok: true };
    }

    // 3. FTP Backdoor Remediation scenario
    if (lower.includes("systemctl stop vsftpd") || lower.includes("service vsftpd stop")) {
      ftpStopped = true;
      return { output: window.LabData.COMMANDS["sudo systemctl stop vsftpd"], ok: true };
    }
    if (lower.includes("systemctl disable vsftpd")) {
      ftpDisabled = true;
      ftpStopped = true;
      return { output: window.LabData.COMMANDS["sudo systemctl disable vsftpd"], ok: true };
    }
    if (lower.includes("banner") && cmd.includes("192.168.100.20")) {
      if (ftpStopped) {
        return {
          output: `PORT   STATE  SERVICE VERSION\n21/tcp closed ftp`,
          ok: true
        };
      }
      return { output: window.LabData.COMMANDS["nmap -sV -p21 --script=banner 192.168.100.20"], ok: true };
    }
    if (lower.includes("ftp-vsftpd-backdoor")) {
      if (ftpStopped) {
        return {
          output: `Starting Nmap 7.99 ( https://nmap.org )\nPORT   STATE  SERVICE\n21/tcp closed ftp\n|_ ftp-vsftpd-backdoor: Dịch vụ FTP đã tắt, không thể khai thác backdoor.`,
          ok: true
        };
      }
      return { output: window.LabData.COMMANDS["nmap -p21 --script ftp-vsftpd-backdoor 192.168.100.20"], ok: true };
    }
    if ((lower.includes("p21,6200") || lower.includes("p 21,6200")) && (cmd.includes("192.168.100.20") || cmd.includes("192.168.202.136"))) {
      if (ftpStopped) {
        return { output: window.LabData.COMMANDS["nmap -p21,6200 192.168.100.20"], ok: true };
      }
      return {
        output: `Starting Nmap 7.99 ( https://nmap.org )
PORT     STATE SERVICE
21/tcp   open  ftp
6200/tcp open  lm-x`,
        ok: true
      };
    }
    if ((lower.includes("p6200") || lower.includes("p 6200")) && (cmd.includes("192.168.100.20") || cmd.includes("192.168.202.136"))) {
      if (ftpStopped) {
        return {
          output: `PORT     STATE  SERVICE\n6200/tcp closed lm-x\n[✓] Cổng ẩn backdoor 6200 đã đóng.`,
          ok: true
        };
      }
      return { output: window.LabData.COMMANDS["nmap -p6200 192.168.100.20"], ok: true };
    }

    // 4. NFS Port 111 / 2049 Audit & Isolation scenario
    if (lower.includes("iptables") && (lower.includes("111") || lower.includes("2049"))) {
      nfsIsolated = true;
      return {
        output: window.LabData.COMMANDS["sudo iptables -A INPUT -p tcp --dport 111 -j REJECT && sudo iptables -A INPUT -p tcp --dport 2049 -j REJECT"],
        ok: true
      };
    }
    if (lower.includes("showmount -e") && cmd.includes("192.168.202.141")) {
      if (nfsIsolated) {
        return {
          output: `clnt_create: RPC: Port mapper failure - Unable to receive: errno 111 (Connection refused)\n[✓] Kết nối NFS/RPC tới 192.168.202.141 đã bị từ chối.`,
          ok: true
        };
      }
      return { output: window.LabData.COMMANDS["showmount -e 192.168.202.141"], ok: true };
    }
    if ((lower.includes("nfs-showmount") || lower.includes("nfs-ls")) && cmd.includes("192.168.202.141")) {
      if (nfsIsolated) {
        return { output: window.LabData.COMMANDS["nmap -p 111,2049 --script nfs-showmount 192.168.202.141"], ok: true };
      }
      return { output: window.LabData.COMMANDS["nmap -p 111,2049 --script nfs-showmount,nfs-ls 192.168.202.141"], ok: true };
    }
    if (lower.includes("111,2049") && lower.includes("nmap")) {
      if (nfsIsolated) {
        return { output: window.LabData.COMMANDS["nmap -p 111,2049 --script nfs-showmount 192.168.202.141"], ok: true };
      }
      return { output: window.LabData.COMMANDS["nmap -sV -p 111,2049 --reason 192.168.202.141"], ok: true };
    }

    // 5. SSH Dynamic Tunnel (-D 1080) & MySQL Audit via Proxychains
    if (lower.includes("proxychains4.conf")) {
      return { output: window.LabData.COMMANDS["tail -n 5 /etc/proxychains4.conf"], ok: true };
    }
    if (lower.includes("-d 1080") && lower.includes("ssh")) {
      return {
        output: window.LabData.COMMANDS["ssh -N -D 1080 -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedKeyTypes=+ssh-rsa -o MACs=+hmac-sha1,hmac-md5 msfadmin@192.168.56.104 &"],
        ok: true
      };
    }
    if (lower.includes("ss -tlnp") && lower.includes("1080")) {
      return { output: window.LabData.COMMANDS["ss -tlnp | grep 1080"], ok: true };
    }
    if (lower.includes("proxychains4") && lower.includes("mysql-info")) {
      return { output: window.LabData.COMMANDS["proxychains4 nmap -sT -Pn -p 3306 --script mysql-info,mysql-variables 192.168.56.104"], ok: true };
    }
    if (lower.includes("proxychains4") && lower.includes("192.168.56.104")) {
      return { output: window.LabData.COMMANDS["proxychains4 nmap -sT -Pn -p 21,22,80,3306 -sV 192.168.56.104"], ok: true };
    }

    // 6. SSH Brute-Force (ssh-brute) & Interactive SSH Login (192.168.56.104)
    if (lower.startsWith("ping ") && cmd.includes("192.168.56.104")) {
      return { output: window.LabData.COMMANDS["ping -c 3 192.168.56.104"], ok: true };
    }
    if (lower.includes("ssh-brute") && cmd.includes("192.168.56.104")) {
      return {
        output: window.LabData.COMMANDS["nmap -p 22 --script ssh-brute --script-args userdb=/home/kali/my_users.txt,passdb=/home/kali/my_pass.txt 192.168.56.104"],
        ok: true
      };
    }
    if (lower.includes("nmap") && lower.includes("-p 22") && cmd.includes("192.168.56.104") && !lower.includes("proxychains")) {
      return { output: window.LabData.COMMANDS["nmap -sV -p 22 192.168.56.104"], ok: true };
    }
    if (lower.startsWith("ssh ") && cmd.includes("msfadmin@192.168.56.104") && !lower.includes("-d 1080")) {
      return {
        output: window.LabData.COMMANDS["ssh -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedKeyTypes=+ssh-rsa -o MACs=+hmac-sha1,hmac-md5 msfadmin@192.168.56.104"],
        ok: true,
        nextShell: "msf_ssh"
      };
    }

    return null;
  }

  return {
    resetState,
    handleRemediationCmd,
    isSmbFixed: () => smbFixed,
    isFtpStopped: () => ftpStopped,
    isFtpDisabled: () => ftpDisabled,
    isNfsIsolated: () => nfsIsolated
  };
})();
