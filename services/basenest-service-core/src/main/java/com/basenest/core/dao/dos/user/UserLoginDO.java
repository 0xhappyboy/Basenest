package com.basenest.core.dao.dos.user;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDateTime;

/**
 * @ClassName UserLoginDO
 * @Description User login token table DO
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class UserLoginDO {
    private Long id;
    private Long userId;
    private String token;
    private LocalDateTime expireTime;
    private String ipAddress;
    private String userAgent;
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}