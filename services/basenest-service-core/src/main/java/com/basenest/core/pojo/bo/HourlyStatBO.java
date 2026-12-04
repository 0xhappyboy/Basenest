package com.basenest.core.pojo.bo;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;
/**
 * @ClassName HourlyStatBO
 * @Description Hourly statistics BO
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
public class HourlyStatBO {
    private Integer hour;
    private Long calls;
    private Long tokens;
}