package com.basenest.core.pojo.bo;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;
/**
 * @ClassName DailyStatBO
 * @Description Daily statistics BO
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
public class DailyStatBO {
    private String date;
    private Long calls;
    private Long tokens;
    private Long successCalls;
    private Long failCalls;
}