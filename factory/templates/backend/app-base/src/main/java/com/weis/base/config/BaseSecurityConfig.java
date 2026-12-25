package com.weis.base.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import com.weis.base.constant.BaseConstants;
import com.weis.framework.config.SecurityConfig;

@Configuration
@ConditionalOnProperty(prefix = "weis.security", name = "framework-config", havingValue = "false")
public class BaseSecurityConfig extends SecurityConfig
{
    @Override
    protected String[] extraPermitAll()
    {
        return new String[] { BaseConstants.OPEN_API + "**" };
    }
}
