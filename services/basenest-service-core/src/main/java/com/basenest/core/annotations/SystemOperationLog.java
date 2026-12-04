package com.basenest.core.annotations;

import java.lang.annotation.*;

/**
 * @ClassName SystemOperationLog
 * @Description
 * @Author happyboy
 * @Date 2026/12/5 00:25
 * @Version 1.0
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface SystemOperationLog {
    String module() default "";

    String operation() default "";
}
